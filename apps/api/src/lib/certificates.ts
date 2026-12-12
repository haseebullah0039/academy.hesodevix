import PDFDocument from "pdfkit";
import QRCode from "qrcode";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { prisma } from "../db";
import { config } from "../config";
import { resolveKey } from "./storage";

/** 64 bits of randomness → unguessable, e.g. HDA-9F3A-12BC-77DE-0A41. */
export const newCertCode = () => { const h = crypto.randomBytes(8).toString("hex").toUpperCase(); return `HDA-${h.slice(0, 4)}-${h.slice(4, 8)}-${h.slice(8, 12)}-${h.slice(12)}`; };
/** Public display form of a CNIC: only the last digit group is shown. */
export const maskCnic = (c?: string | null) => { const d = (c ?? "").replace(/\D/g, ""); return d.length >= 5 ? `*****-*******-${d.slice(-1)}` : null; };

/** Completion rule: % of lessons completed ≥ course.completionPercent, and (optionally) all quizzes passed. */
export async function evaluateCompletion(userId: string, courseId: string) {
  const course = await prisma.course.findUniqueOrThrow({ where: { id: courseId } });
  const total = await prisma.lesson.count({ where: { module: { courseId } } });
  const done = await prisma.lessonProgress.count({ where: { userId, completedAt: { not: null }, lesson: { module: { courseId } } } });
  const percent = total ? Math.round((done / total) * 100) : 0;
  let quizzesOk = true;
  if (course.requireQuizzesPassed) {
    const quizzes = await prisma.quiz.findMany({ where: { courseId }, select: { id: true } });
    for (const q of quizzes) {
      if (!(await prisma.quizAttempt.count({ where: { quizId: q.id, userId, passed: true } }))) { quizzesOk = false; break; }
    }
  }
  return { percent, total, done, eligible: total > 0 && percent >= course.completionPercent && quizzesOk, required: course.completionPercent };
}

export type CertExtra = { fatherName?: string | null; cnic?: string | null; publicConsent?: boolean; durationText?: string | null; issuedById?: string; photoKey?: string | null; reissuedFromId?: string };

/** Issues a certificate. Only one non-revoked certificate may exist per student+course; a revoked one can be reissued. */
export async function issueCertificate(userId: string, courseId: string, extra: CertExtra = {}) {
  const existing = await prisma.certificate.findFirst({ where: { userId, courseId, revokedAt: null } });
  if (existing) return existing;
  const [tpl, enr, course] = await Promise.all([
    prisma.certificateTemplate.findFirst({ where: { isDefault: true } }),
    prisma.enrollment.findUnique({ where: { userId_courseId: { userId, courseId } }, include: { batch: true } }),
    prisma.course.findUniqueOrThrow({ where: { id: courseId }, select: { durationWeeks: true } }),
  ]);
  const cert = await prisma.certificate.create({ data: {
    code: newCertCode(), userId, courseId, templateId: tpl?.id,
    durationText: extra.durationText ?? (course.durationWeeks ? `${course.durationWeeks} weeks` : null),
    batchName: enr?.batch?.name ?? null,
    fatherName: extra.fatherName ?? null, cnic: extra.cnic ?? null, publicConsent: extra.publicConsent ?? false,
    photoKey: extra.photoKey ?? null, issuedById: extra.issuedById, reissuedFromId: extra.reissuedFromId } });
  await prisma.enrollment.updateMany({ where: { userId, courseId }, data: { status: "COMPLETED", completedAt: new Date() } });
  await prisma.notification.create({ data: { userId, title: "Certificate issued", body: "Congratulations! Your certificate is ready.", link: "/dashboard/certificates" } });
  return cert;
}

export type CertDesign = "classic" | "modern";
const LOGO = path.resolve(__dirname, "../../../web/public/brand/logo-icon.png");
const fmtDate = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/** Renders the certificate PDF. Two branded designs; includes QR → /verify/<code>, and the student photo when one was uploaded. */
export async function renderCertificatePdf(certId: string, design: CertDesign = "classic"): Promise<Buffer> {
  const c = await prisma.certificate.findUniqueOrThrow({ where: { id: certId }, include: { user: true, course: true, template: true } });
  const verifyUrl = `${config.PUBLIC_WEB_URL}/verify/${c.code}`;
  const dark = design === "modern";
  const qr = await QRCode.toBuffer(verifyUrl, { margin: 1, width: 260, color: { dark: "#17102b", light: "#ffffff" } });
  const doc = new PDFDocument({ size: "A4", layout: "landscape", margin: 0, info: { Title: `Certificate ${c.code}`, Author: "HesoDevix Academy" } });
  const chunks: Buffer[] = [];
  doc.on("data", (b) => chunks.push(b));
  const done = new Promise<Buffer>((r) => doc.on("end", () => r(Buffer.concat(chunks))));
  const W = doc.page.width, H = doc.page.height;
  const ink = "#17102b", purple = "#7D40D8", gold = "#FAB014";

  if (dark) {
    doc.rect(0, 0, W, H).fill("#FBF8F3");
    doc.rect(0, 0, 230, H).fill(ink);
    doc.rect(230, 0, 6, H).fill(gold);
    if (fs.existsSync(LOGO)) doc.image(LOGO, 70, 60, { width: 90 });
    doc.fillColor("#fff").font("Helvetica-Bold").fontSize(17).text("HesoDevix", 30, 170, { width: 170, align: "center" });
    doc.fillColor(gold).text("Academy", 30, 192, { width: 170, align: "center" });
    doc.fillColor("#ffffffaa").font("Helvetica").fontSize(9).text("Chakdara, Lower Dir, Khyber Pakhtunkhwa, Pakistan", 30, 230, { width: 170, align: "center" });
    doc.roundedRect(60, 340, 110, 110, 8).fill("#fff"); doc.image(qr, 66, 346, { width: 98 });
    doc.fillColor("#ffffffaa").fontSize(8).text("Scan to verify", 30, 458, { width: 170, align: "center" });
  } else {
    doc.rect(0, 0, W, H).fill("#FFFDF8");
    doc.rect(20, 20, W - 40, H - 40).lineWidth(4).stroke(purple);
    doc.rect(30, 30, W - 60, H - 60).lineWidth(1).stroke(gold);
    if (fs.existsSync(LOGO)) doc.image(LOGO, W / 2 - 28, 48, { width: 56 });
  }

  const x0 = dark ? 270 : 60, cw = dark ? W - 270 - 50 : W - 120, cx = x0;
  const top = dark ? 52 : 112;
  doc.fillColor(ink).font("Helvetica-Bold").fontSize(dark ? 28 : 32).text("Certificate of Completion", cx, top, { width: cw, align: dark ? "left" : "center" });
  doc.fillColor(purple).font("Helvetica").fontSize(11).text("HesoDevix Academy  ·  A HesoDevix Studio initiative", cx, top + (dark ? 38 : 42), { width: cw, align: dark ? "left" : "center" });

  // optional student photo
  let photoW = 0;
  if (c.photoKey) {
    try {
      const pp = resolveKey(c.photoKey);
      if (fs.existsSync(pp)) { const px = dark ? W - 50 - 92 : W - 60 - 92, py = top + 70; doc.save().roundedRect(px, py, 92, 112, 6).clip().image(pp, px, py, { width: 92, height: 112, cover: [92, 112] }).restore(); doc.roundedRect(px, py, 92, 112, 6).lineWidth(1.5).stroke(gold); photoW = 108; }
    } catch { /* photo is optional */ }
  }
  const tw = cw - photoW;
  const al = dark ? "left" : "center";
  doc.fillColor("#555").font("Helvetica").fontSize(12).text("This is to certify that", cx, top + 84, { width: tw, align: al });
  doc.fillColor(ink).font("Helvetica-Bold").fontSize(c.user.fullName.length > 26 ? 26 : 32).text(c.user.fullName, cx, top + 106, { width: tw, align: al });
  if (c.fatherName) doc.fillColor("#555").font("Helvetica").fontSize(12).text(`S/O, D/O  ${c.fatherName}`, cx, top + 150, { width: tw, align: al });
  const body = (c.template?.bodyText ?? "has successfully completed the course {{course}} on {{date}}.")
    .replace("{{student}}", c.user.fullName).replace("{{course}}", c.course.title).replace("{{date}}", fmtDate(c.issuedAt));
  doc.fillColor("#333").font("Helvetica").fontSize(14).text(body, cx, top + 178, { width: tw, align: al });

  const meta: [string, string][] = [["Course", c.course.title], ...(c.durationText ? [["Duration", c.durationText] as [string, string]] : []), ...(c.batchName ? [["Batch", c.batchName] as [string, string]] : []), ["Issued", fmtDate(c.issuedAt)]];
  const mw = cw / meta.length;
  meta.forEach(([k, v], i) => {
    doc.fillColor("#888").font("Helvetica").fontSize(8).text(k.toUpperCase(), cx + i * mw, H - 190, { width: mw - 10, align: dark ? "left" : "center" });
    doc.fillColor(ink).font("Helvetica-Bold").fontSize(10).text(v, cx + i * mw, H - 177, { width: mw - 10, align: dark ? "left" : "center" });
  });

  if (!dark) { doc.image(qr, 60, H - 150, { width: 84 }); }
  doc.fillColor("#555").font("Helvetica").fontSize(8.5)
    .text(`Certificate ID: ${c.code}`, dark ? cx : 154, H - 100, { width: 300 })
    .text(`Verify online: ${verifyUrl}`, dark ? cx : 154, H - 88, { width: 330 });
  doc.moveTo(W - 300, H - 98).lineTo(W - 70, H - 98).lineWidth(0.8).stroke("#999");
  doc.fillColor(ink).font("Helvetica-Bold").fontSize(12).text(c.template?.signerName ?? "Haseebullah", W - 300, H - 90, { width: 230, align: "center" });
  doc.font("Helvetica").fontSize(8.5).fillColor("#555").text(c.template?.signerTitle ?? "Founder, CEO & Lead Instructor — HesoDevix Academy", W - 300, H - 74, { width: 230, align: "center" });
  if (c.revokedAt) { doc.save().rotate(-25, { origin: [W / 2, H / 2] }).fillColor("#dc2626").opacity(0.25).font("Helvetica-Bold").fontSize(110).text("REVOKED", 0, H / 2 - 60, { width: W, align: "center" }).restore(); }
  doc.end();
  return done;
}
