import { Router, type Response } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { prisma } from "../db";
import { config, isProd } from "../config";
import { ah } from "../lib/async";
import { badRequest, unauthorized } from "../lib/errors";
import { hashPassword, randomToken, sha256, signAccess, stripTags, verifyPassword } from "../lib/security";
import { sendMail } from "../lib/mailer";
import { audit } from "../lib/audit";
import { ACCESS_COOKIE, REFRESH_COOKIE, authenticate } from "../middleware/auth";
import { body } from "../middleware/validate";

export const authRouter = Router();

const strict = rateLimit({ windowMs: 15 * 60_000, limit: 20, standardHeaders: true, legacyHeaders: false,
  message: { error: "Too many attempts, please try again later" } });

const password = z.string().min(10, "Use at least 10 characters").max(128)
  .regex(/[a-z]/i, "Include letters").regex(/\d/, "Include a number");

const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email().max(200),
  phone: z.string().trim().max(30).optional(),
  password,
  education: z.string().trim().max(200).optional(),
  city: z.string().trim().max(100).optional(),
  preferredMode: z.enum(["ONLINE", "PHYSICAL", "HYBRID"]).default("ONLINE"),
  referralCode: z.string().trim().max(40).optional(),
});

const emailVerificationEnforced = () => isProd || !!config.SMTP_HOST;

function cookieOpts(maxAgeMs: number) {
  return { httpOnly: true, secure: isProd, sameSite: "lax" as const, path: "/", maxAge: maxAgeMs,
    ...(config.COOKIE_DOMAIN ? { domain: config.COOKIE_DOMAIN } : {}) };
}

async function issueSession(res: Response, user: { id: string; role: any; tokenVersion: number }, ip?: string, ua?: string) {
  const refresh = randomToken(48);
  await prisma.authToken.create({
    data: { userId: user.id, type: "REFRESH", tokenHash: sha256(refresh),
      expiresAt: new Date(Date.now() + 30 * 864e5), ip, userAgent: ua?.slice(0, 200) },
  });
  res.cookie(ACCESS_COOKIE, signAccess({ sub: user.id, role: user.role, tv: user.tokenVersion }), cookieOpts(15 * 60_000));
  res.cookie(REFRESH_COOKIE, refresh, { ...cookieOpts(30 * 864e5), path: "/api/auth" });
}

async function newStudentCode() {
  const year = new Date().getFullYear();
  for (let i = 0; i < 8; i++) {
    const code = `HDA-${year}-${String(Math.floor(Math.random() * 1e6)).padStart(6, "0")}`;
    if (!(await prisma.studentProfile.findUnique({ where: { studentCode: code } }))) return code;
  }
  throw new Error("Could not allocate student ID");
}

async function sendVerification(userId: string, email: string, name: string) {
  const raw = randomToken();
  await prisma.authToken.create({
    data: { userId, type: "EMAIL_VERIFY", tokenHash: sha256(raw), expiresAt: new Date(Date.now() + 24 * 3600e3) },
  });
  const link = `${config.PUBLIC_WEB_URL}/verify-email?token=${raw}`;
  await sendMail(email, "Verify your email",
    `<p>Assalam o Alaikum ${stripTags(name)},</p><p>Welcome to HesoDevix Academy. Verify your email: <a href="${link}">${link}</a></p>`);
}

authRouter.post("/register", strict, ah(async (req, res) => {
  const d = body(req, registerSchema);
  const exists = await prisma.user.findUnique({ where: { email: d.email } });
  // Generic response to avoid account enumeration
  if (exists) return void res.status(201).json({ ok: true, needsVerification: emailVerificationEnforced() });

  const active = !emailVerificationEnforced();
  let referrer: { id: string; userId: string } | null = null;
  if (d.referralCode) {
    const enabled = await prisma.setting.findUnique({ where: { key: "affiliate.enabled" } });
    if (enabled?.value === true)
      referrer = await prisma.referralCode.findFirst({ where: { code: d.referralCode, isActive: true }, select: { id: true, userId: true } });
  }
  const user = await prisma.user.create({
    data: {
      email: d.email, passwordHash: await hashPassword(d.password), role: "STUDENT",
      status: active ? "ACTIVE" : "PENDING", emailVerifiedAt: active ? new Date() : null,
      fullName: stripTags(d.fullName), phone: d.phone,
      student: { create: { studentCode: await newStudentCode(), education: d.education && stripTags(d.education),
        city: d.city && stripTags(d.city), preferredMode: d.preferredMode, referredById: referrer?.userId } },
    },
  });
  if (!active) await sendVerification(user.id, user.email, user.fullName);
  res.status(201).json({ ok: true, needsVerification: !active });
}));

authRouter.post("/verify-email", strict, ah(async (req, res) => {
  const { token } = body(req, z.object({ token: z.string().min(10).max(200) }));
  const t = await prisma.authToken.findUnique({ where: { tokenHash: sha256(token) } });
  if (!t || t.type !== "EMAIL_VERIFY" || t.usedAt || t.expiresAt < new Date()) throw badRequest("Link is invalid or expired");
  await prisma.$transaction([
    prisma.authToken.update({ where: { id: t.id }, data: { usedAt: new Date() } }),
    prisma.user.update({ where: { id: t.userId }, data: { emailVerifiedAt: new Date(), status: "ACTIVE" } }),
  ]);
  res.json({ ok: true });
}));

authRouter.post("/resend-verification", strict, ah(async (req, res) => {
  const { email } = body(req, z.object({ email: z.string().trim().toLowerCase().email() }));
  const u = await prisma.user.findUnique({ where: { email } });
  if (u && u.status === "PENDING") await sendVerification(u.id, u.email, u.fullName);
  res.json({ ok: true });
}));

authRouter.post("/login", strict, ah(async (req, res) => {
  const d = body(req, z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1).max(128) }));
  const u = await prisma.user.findUnique({ where: { email: d.email } });
  // Always run a hash comparison to keep timing similar for unknown emails
  const ok = await verifyPassword(d.password, u?.passwordHash ?? "$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidinv");
  if (!u || !ok) throw unauthorized("Incorrect email or password");
  if (u.status === "PENDING") throw unauthorized("Please verify your email before logging in");
  if (u.status === "SUSPENDED") throw unauthorized("This account is suspended. Contact contact@hesodevixstudio.com");
  await prisma.user.update({ where: { id: u.id }, data: { lastLoginAt: new Date() } });
  await issueSession(res, u, req.ip, req.headers["user-agent"]);
  req.user = { id: u.id, role: u.role };
  await audit(req, "auth.login", "User", u.id);
  res.json({ user: { id: u.id, fullName: u.fullName, email: u.email, role: u.role, avatarUrl: u.avatarUrl } });
}));

authRouter.post("/refresh", ah(async (req, res) => {
  const raw = req.cookies?.[REFRESH_COOKIE];
  if (!raw) throw unauthorized();
  const t = await prisma.authToken.findUnique({ where: { tokenHash: sha256(raw) }, include: { user: true } });
  if (!t || t.type !== "REFRESH" || t.usedAt || t.expiresAt < new Date() || t.user.status !== "ACTIVE") throw unauthorized();
  // Rotate: single-use refresh tokens
  await prisma.authToken.update({ where: { id: t.id }, data: { usedAt: new Date() } });
  await issueSession(res, t.user, req.ip, req.headers["user-agent"]);
  res.json({ ok: true });
}));

authRouter.post("/logout", ah(async (req, res) => {
  const raw = req.cookies?.[REFRESH_COOKIE];
  if (raw) await prisma.authToken.updateMany({ where: { tokenHash: sha256(raw), usedAt: null }, data: { usedAt: new Date() } });
  res.clearCookie(ACCESS_COOKIE, { path: "/" });
  res.clearCookie(REFRESH_COOKIE, { path: "/api/auth" });
  res.json({ ok: true });
}));

authRouter.post("/forgot-password", strict, ah(async (req, res) => {
  const { email } = body(req, z.object({ email: z.string().trim().toLowerCase().email() }));
  const u = await prisma.user.findUnique({ where: { email } });
  if (u && u.status !== "SUSPENDED") {
    const raw = randomToken();
    await prisma.authToken.create({ data: { userId: u.id, type: "PASSWORD_RESET", tokenHash: sha256(raw), expiresAt: new Date(Date.now() + 3600e3) } });
    const link = `${config.PUBLIC_WEB_URL}/reset-password?token=${raw}`;
    await sendMail(u.email, "Reset your password", `<p>Reset your HesoDevix Academy password (valid 1 hour): <a href="${link}">${link}</a></p>`);
  }
  res.json({ ok: true }); // identical response whether or not the account exists
}));

authRouter.post("/reset-password", strict, ah(async (req, res) => {
  const d = body(req, z.object({ token: z.string().min(10).max(200), password }));
  const t = await prisma.authToken.findUnique({ where: { tokenHash: sha256(d.token) } });
  if (!t || t.type !== "PASSWORD_RESET" || t.usedAt || t.expiresAt < new Date()) throw badRequest("Link is invalid or expired");
  await prisma.$transaction([
    prisma.authToken.update({ where: { id: t.id }, data: { usedAt: new Date() } }),
    // bumping tokenVersion revokes all existing access tokens
    prisma.user.update({ where: { id: t.userId }, data: { passwordHash: await hashPassword(d.password), tokenVersion: { increment: 1 } } }),
    prisma.authToken.updateMany({ where: { userId: t.userId, type: "REFRESH", usedAt: null }, data: { usedAt: new Date() } }),
  ]);
  res.json({ ok: true });
}));

authRouter.get("/me", authenticate, ah(async (req, res) => {
  const u = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: { id: true, email: true, fullName: true, phone: true, role: true, avatarUrl: true, createdAt: true,
      student: { select: { studentCode: true, preferredMode: true, education: true, city: true } } },
  });
  res.json({ user: u });
}));

authRouter.post("/change-password", authenticate, strict, ah(async (req, res) => {
  const d = body(req, z.object({ current: z.string().max(128), password }));
  const u = await prisma.user.findUniqueOrThrow({ where: { id: req.user!.id } });
  if (!(await verifyPassword(d.current, u.passwordHash))) throw badRequest("Current password is incorrect");
  await prisma.user.update({ where: { id: u.id }, data: { passwordHash: await hashPassword(d.password), tokenVersion: { increment: 1 } } });
  await audit(req, "auth.change_password", "User", u.id);
  res.clearCookie(ACCESS_COOKIE, { path: "/" });
  res.json({ ok: true, relogin: true });
}));
