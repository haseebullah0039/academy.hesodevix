import { feeCents } from "../lib/fees";
import { Router } from "express";
import fs from "node:fs";
import { z } from "zod";
import { prisma } from "../db";
import { ah } from "../lib/async";
import { audit } from "../lib/audit";
import { badRequest, forbidden, notFound } from "../lib/errors";
import { notify } from "../lib/notify";
import { hashPassword, stripTags } from "../lib/security";
import { resolveKey } from "../lib/storage";
import { authenticate, staff, superAdmin } from "../middleware/auth";
import { body, idParam, query } from "../middleware/validate";

export const adminOps = Router();
adminOps.use(authenticate, staff);

adminOps.get("/stats", ah(async (_req, res) => {
  const [students, courses, pendingEnrollments, pendingPayments, upcoming] = await Promise.all([
    prisma.user.count({ where: { role: "STUDENT" } }), prisma.course.count({ where: { status: "PUBLISHED" } }),
    prisma.enrollment.count({ where: { status: "APPLIED" } }), prisma.payment.count({ where: { status: "PENDING" } }),
    prisma.liveSession.count({ where: { status: "SCHEDULED", scheduledAt: { gte: new Date() } } }),
  ]);
  res.json({ students, courses, pendingEnrollments, pendingPayments, upcomingSessions: upcoming });
}));

// ── Users / students ──
adminOps.get("/users", ah(async (req, res) => {
  const q = query(req, z.object({ role: z.enum(["SUPER_ADMIN", "ADMIN", "INSTRUCTOR", "STUDENT"]).optional(), q: z.string().max(100).optional(),
    page: z.coerce.number().int().min(1).default(1) }));
  const where = { ...(q.role ? { role: q.role } : {}),
    ...(q.q ? { OR: [{ fullName: { contains: q.q } }, { email: { contains: q.q } }] } : {}) };
  const [items, total] = await Promise.all([
    prisma.user.findMany({ where, orderBy: { createdAt: "desc" }, skip: (q.page - 1) * 25, take: 25,
      select: { id: true, email: true, fullName: true, phone: true, role: true, status: true, createdAt: true, lastLoginAt: true, student: { select: { studentCode: true } } } }),
    prisma.user.count({ where })]);
  res.json({ items, total });
}));
adminOps.post("/users/:id/status", ah(async (req, res) => {
  const id = idParam(req); const { status } = body(req, z.object({ status: z.enum(["ACTIVE", "SUSPENDED"]) }));
  const target = await prisma.user.findUnique({ where: { id } }); if (!target) throw notFound();
  if (target.role === "SUPER_ADMIN" || (target.role === "ADMIN" && req.user!.role !== "SUPER_ADMIN")) throw forbidden();
  await prisma.user.update({ where: { id }, data: { status, tokenVersion: { increment: 1 } } });
  await audit(req, `user.${status.toLowerCase()}`, "User", id); res.json({ ok: true });
}));
// Only a Super Admin may create privileged accounts
adminOps.post("/users", superAdmin, ah(async (req, res) => {
  const d = body(req, z.object({ fullName: z.string().min(2).max(100), email: z.string().email().toLowerCase(), password: z.string().min(12).max(128),
    role: z.enum(["ADMIN", "INSTRUCTOR"]), designation: z.string().max(200).optional(), bio: z.string().max(3000).optional(),
    expertise: z.array(z.string().max(60)).max(20).default([]), portfolioUrl: z.string().url().optional() }));
  const slug = d.fullName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const u = await prisma.user.create({ data: { email: d.email, fullName: stripTags(d.fullName), role: d.role, status: "ACTIVE", emailVerifiedAt: new Date(),
    passwordHash: await hashPassword(d.password),
    ...(d.role === "INSTRUCTOR" ? { instructor: { create: { slug, designation: d.designation ?? "Instructor — HesoDevix Academy", bio: d.bio ?? "", expertise: d.expertise, portfolioUrl: d.portfolioUrl } } } : {}) },
    select: { id: true, email: true, role: true } });
  await audit(req, "user.create", "User", u.id, { role: d.role }); res.status(201).json({ item: u });
}));

// ── Enrollments ──
adminOps.get("/enrollments", ah(async (req, res) => {
  const { status } = query(req, z.object({ status: z.enum(["APPLIED", "APPROVED", "ACTIVE", "COMPLETED", "REJECTED", "CANCELLED"]).optional() }));
  res.json({ items: await prisma.enrollment.findMany({ where: status ? { status } : {}, orderBy: { createdAt: "desc" }, take: 200,
    include: { user: { select: { fullName: true, email: true, student: { select: { studentCode: true } } } }, course: { select: { title: true, priceCents: true } },
      payments: { select: { id: true, status: true } } } }) });
}));
adminOps.post("/enrollments/:id/status", ah(async (req, res) => {
  const id = idParam(req); const { status, note } = body(req, z.object({ status: z.enum(["APPROVED", "ACTIVE", "REJECTED", "CANCELLED"]), note: z.string().max(500).optional() }));
  const e = await prisma.enrollment.findUnique({ where: { id }, include: { course: true } }); if (!e) throw notFound();
  if (status === "ACTIVE" && !e.course.isFree && feeCents(e.course, e.mode) > 0 && !(await prisma.payment.count({ where: { enrollmentId: id, status: "VERIFIED" } })))
    throw badRequest("Verify a payment before activating a paid enrollment");
  await prisma.enrollment.update({ where: { id }, data: { status, note } });
  await notify(e.userId, `Enrollment ${status.toLowerCase()}`, `${e.course.title}`, "/dashboard/courses", true);
  await audit(req, `enrollment.${status.toLowerCase()}`, "Enrollment", id); res.json({ ok: true });
}));

// ── Payments ──
adminOps.get("/payments", ah(async (req, res) => {
  const { status } = query(req, z.object({ status: z.enum(["PENDING", "VERIFIED", "REJECTED", "REFUND_REQUESTED", "REFUNDED"]).optional() }));
  res.json({ items: await prisma.payment.findMany({ where: status ? { status } : {}, orderBy: { createdAt: "desc" }, take: 200,
    include: { user: { select: { fullName: true, email: true } }, method: { select: { label: true } }, enrollment: { select: { course: { select: { title: true } } } } } }) });
}));
adminOps.get("/payments/:id/proof", ah(async (req, res) => {
  const p = await prisma.payment.findUnique({ where: { id: idParam(req) } });
  if (!p?.proofKey) throw notFound("No proof uploaded");
  const f = resolveKey(p.proofKey); if (!fs.existsSync(f)) throw notFound(); res.sendFile(f);
}));
adminOps.post("/payments/:id/review", ah(async (req, res) => {
  const id = idParam(req);
  const d = body(req, z.object({ status: z.enum(["VERIFIED", "REJECTED", "REFUNDED"]), adminNote: z.string().max(500).optional() }));
  const p = await prisma.payment.findUnique({ where: { id }, include: { enrollment: { include: { course: true, } } } }); if (!p) throw notFound();
  if (d.status === "REFUNDED" && !["VERIFIED", "REFUND_REQUESTED"].includes(p.status)) throw badRequest("Only verified payments can be refunded");
  if (d.status !== "REFUNDED" && p.status !== "PENDING") throw badRequest("Payment already reviewed");
  await prisma.payment.update({ where: { id }, data: { status: d.status, adminNote: d.adminNote, verifiedById: req.user!.id, verifiedAt: new Date() } });
  if (d.status === "VERIFIED") {
    await prisma.enrollment.update({ where: { id: p.enrollmentId }, data: { status: "ACTIVE" } });
    // Affiliate commission is recorded only when the programme is enabled
    const on = (await prisma.setting.findUnique({ where: { key: "affiliate.enabled" } }))?.value === true;
    const stu = await prisma.studentProfile.findUnique({ where: { userId: p.userId } });
    if (on && stu?.referredById) {
      const rc = await prisma.referralCode.findUnique({ where: { userId: stu.referredById } });
      const def = Number((await prisma.setting.findUnique({ where: { key: "affiliate.commissionBps" } }))?.value ?? 0);
      const bps = rc?.commissionBps ?? def;
      if (rc && bps > 0) await prisma.referral.upsert({ where: { enrollmentId: p.enrollmentId },
        create: { codeId: rc.id, referredUserId: p.userId, enrollmentId: p.enrollmentId, commissionCents: Math.floor((p.amountCents * bps) / 10000), status: "PENDING" }, update: {} });
    }
  }
  if (d.status === "REFUNDED") await prisma.enrollment.update({ where: { id: p.enrollmentId }, data: { status: "CANCELLED" } });
  await notify(p.userId, `Payment ${d.status.toLowerCase()}`, p.enrollment.course.title, "/dashboard/payments", true);
  await audit(req, `payment.${d.status.toLowerCase()}`, "Payment", id); res.json({ ok: true });
}));
adminOps.get("/payment-methods", ah(async (_q, res) => res.json({ items: await prisma.paymentMethod.findMany({ orderBy: { sortOrder: "asc" } }) })));
adminOps.put("/payment-methods/:code", ah(async (req, res) => {
  const code = String(req.params.code).toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 30);
  const d = body(req, z.object({ label: z.string().min(2).max(60), instructions: z.string().min(2).max(2000), isActive: z.boolean().default(true), sortOrder: z.number().int().default(0) }));
  const m = await prisma.paymentMethod.upsert({ where: { code }, create: { code, ...d }, update: d });
  await audit(req, "payment_method.save", "PaymentMethod", m.id); res.json({ item: m });
}));

// ── Physical classes ──
adminOps.get("/classrooms", ah(async (_q, res) => res.json({ items: await prisma.classroom.findMany() })));
adminOps.post("/classrooms", ah(async (req, res) => {
  res.status(201).json({ item: await prisma.classroom.create({ data: body(req, z.object({ name: z.string().min(2).max(80), capacity: z.number().int().min(1).max(500), location: z.string().max(200).optional() })) }) });
}));
const batchSchema = z.object({ courseId: z.string(), name: z.string().min(2).max(100), mode: z.enum(["ONLINE", "PHYSICAL", "HYBRID"]).default("PHYSICAL"),
  capacity: z.number().int().min(1).max(500), startDate: z.coerce.date(), endDate: z.coerce.date().optional(), classroomId: z.string().optional(),
  instructorId: z.string().optional(), isActive: z.boolean().default(true),
  schedules: z.array(z.object({ weekday: z.number().int().min(0).max(6), startTime: z.string().regex(/^\d{2}:\d{2}$/), endTime: z.string().regex(/^\d{2}:\d{2}$/) })).default([]) });
adminOps.get("/batches", ah(async (_q, res) => res.json({ items: await prisma.batch.findMany({ include: { course: { select: { title: true } }, classroom: true, schedules: true,
  _count: { select: { enrollments: true } } }, orderBy: { startDate: "desc" } }) })));
adminOps.post("/batches", ah(async (req, res) => {
  const { schedules, ...d } = body(req, batchSchema);
  if (d.classroomId) { const c = await prisma.classroom.findUnique({ where: { id: d.classroomId } }); if (c && d.capacity > c.capacity) throw badRequest(`Classroom holds only ${c.capacity}`); }
  const b = await prisma.batch.create({ data: { ...d, schedules: { create: schedules } } }); await audit(req, "batch.create", "Batch", b.id);
  res.status(201).json({ item: b });
}));
adminOps.patch("/batches/:id", ah(async (req, res) => {
  const { schedules, ...d } = body(req, batchSchema.partial());
  const id = idParam(req);
  const b = await prisma.$transaction(async (tx) => {
    if (schedules) { await tx.batchSchedule.deleteMany({ where: { batchId: id } }); await tx.batchSchedule.createMany({ data: schedules.map((s) => ({ ...s, batchId: id })) }); }
    return tx.batch.update({ where: { id }, data: d });
  });
  res.json({ item: b });
}));
adminOps.get("/batches/:id/students", ah(async (req, res) => {
  res.json({ items: await prisma.enrollment.findMany({ where: { batchId: idParam(req), status: { in: ["APPROVED", "ACTIVE"] } },
    include: { user: { select: { fullName: true, email: true, phone: true, student: { select: { studentCode: true } } } } } }) });
}));
adminOps.get("/holidays", ah(async (_q, res) => res.json({ items: await prisma.holiday.findMany({ orderBy: { date: "asc" } }) })));
adminOps.post("/holidays", ah(async (req, res) => res.status(201).json({ item: await prisma.holiday.create({ data: body(req, z.object({ date: z.coerce.date(), title: z.string().min(2).max(100) })) }) })));
adminOps.delete("/holidays/:id", ah(async (req, res) => { await prisma.holiday.delete({ where: { id: idParam(req) } }); res.json({ ok: true }); }));

// ── Certificates (manual issue / revoke) ──
adminOps.put("/certificate-template", ah(async (req, res) => {
  const d = body(req, z.object({ name: z.string().max(100), bodyText: z.string().max(600), signerName: z.string().max(100), signerTitle: z.string().max(200) }));
  await prisma.certificateTemplate.updateMany({ data: { isDefault: false } });
  res.json({ item: await prisma.certificateTemplate.create({ data: { ...d, isDefault: true } }) });
}));

// ── CMS: FAQs, testimonials, banners, SEO ──
const cms = (path: string, model: "faq" | "testimonial" | "banner", schema: z.ZodObject<any>) => {
  const m = prisma[model] as any;
  adminOps.get(`/${path}`, ah(async (_q, res) => res.json({ items: await m.findMany() })));
  adminOps.post(`/${path}`, ah(async (req, res) => { const it = await m.create({ data: body(req, schema) }); await audit(req, `${model}.create`, model, it.id); res.status(201).json({ item: it }); }));
  adminOps.patch(`/${path}/:id`, ah(async (req, res) => res.json({ item: await m.update({ where: { id: idParam(req) }, data: body(req, schema.partial()) }) })));
  adminOps.delete(`/${path}/:id`, ah(async (req, res) => { await m.delete({ where: { id: idParam(req) } }); await audit(req, `${model}.delete`, model, idParam(req)); res.json({ ok: true }); }));
};
cms("faqs", "faq", z.object({ question: z.string().min(3).max(300), answer: z.string().min(3).max(3000), sortOrder: z.number().int().default(0), isPublished: z.boolean().default(true) }));
cms("testimonials", "testimonial", z.object({ name: z.string().min(2).max(100), role: z.string().max(100).optional(), quote: z.string().min(10).max(1000), isVerified: z.boolean().default(false), isPublished: z.boolean().default(false) }));
cms("banners", "banner", z.object({ title: z.string().min(2).max(160), subtitle: z.string().max(300).optional(), imageUrl: z.string().max(500).optional(), ctaLabel: z.string().max(40).optional(), ctaHref: z.string().max(300).optional(), isActive: z.boolean().default(true), sortOrder: z.number().int().default(0) }));
adminOps.put("/seo", ah(async (req, res) => {
  const d = body(req, z.object({ path: z.string().max(200), title: z.string().max(70), description: z.string().max(170), ogImage: z.string().max(500).optional() }));
  res.json({ item: await prisma.pageSeo.upsert({ where: { path: d.path }, create: d, update: d }) });
}));

// ── Settings (key/value) ──
const SETTING_KEYS = ["academy.name", "academy.tagline", "academy.contactEmail", "academy.phone", "academy.address", "social.links", "affiliate.enabled", "affiliate.commissionBps"];
adminOps.get("/settings", ah(async (_q, res) => { const rows = await prisma.setting.findMany(); res.json({ settings: Object.fromEntries(rows.map((r) => [r.key, r.value])) }); }));
adminOps.put("/settings", ah(async (req, res) => {
  const d = body(req, z.record(z.string(), z.any()));
  for (const [k, v] of Object.entries(d)) {
    if (!SETTING_KEYS.includes(k)) throw badRequest(`Unknown setting ${k}`);
    if (k.startsWith("affiliate.") && req.user!.role !== "SUPER_ADMIN") throw forbidden("Only a Super Admin can change affiliate settings");
    await prisma.setting.upsert({ where: { key: k }, create: { key: k, value: v }, update: { value: v } });
  }
  await audit(req, "settings.update", "Setting", undefined, { keys: Object.keys(d) }); res.json({ ok: true });
}));

// ── Affiliate ──
adminOps.get("/referrals", ah(async (_q, res) => res.json({ items: await prisma.referral.findMany({ orderBy: { createdAt: "desc" }, include: { code: { select: { code: true } } } }) })));
adminOps.post("/referrals/:id/status", ah(async (req, res) => {
  const { status } = body(req, z.object({ status: z.enum(["APPROVED", "PAID", "REJECTED"]) }));
  await prisma.referral.update({ where: { id: idParam(req) }, data: { status } }); await audit(req, `referral.${status.toLowerCase()}`, "Referral", idParam(req)); res.json({ ok: true });
}));
adminOps.post("/referral-codes", ah(async (req, res) => {
  const d = body(req, z.object({ userId: z.string(), code: z.string().regex(/^[A-Z0-9]{4,20}$/), commissionBps: z.number().int().min(0).max(5000).optional() }));
  res.status(201).json({ item: await prisma.referralCode.create({ data: d }) });
}));

// ── Contact inbox & audit ──
adminOps.get("/contact-messages", ah(async (_q, res) => res.json({ items: await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 100 }) })));
adminOps.post("/contact-messages/:id/handled", ah(async (req, res) => { await prisma.contactMessage.update({ where: { id: idParam(req) }, data: { handledAt: new Date() } }); res.json({ ok: true }); }));
adminOps.get("/audit-logs", ah(async (req, res) => {
  const { page } = query(req, z.object({ page: z.coerce.number().int().min(1).default(1) }));
  res.json({ items: await prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, skip: (page - 1) * 50, take: 50, include: { actor: { select: { fullName: true, role: true } } } }) });
}));
