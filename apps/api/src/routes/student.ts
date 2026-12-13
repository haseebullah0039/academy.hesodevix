import { feeCents } from "../lib/fees";
import { Router } from "express";
import fs from "node:fs";
import { z } from "zod";
import { prisma } from "../db";
import { ah } from "../lib/async";
import { audit } from "../lib/audit";
import { assertCourseAccess } from "../lib/access";
import { evaluateCompletion, renderCertificatePdf } from "../lib/certificates";
import { badRequest, forbidden, notFound } from "../lib/errors";
import { keyFor, resolveKey, uploader } from "../lib/storage";
import { stripTags } from "../lib/security";
import { authenticate } from "../middleware/auth";
import { body, idParam } from "../middleware/validate";

export const studentRouter = Router();
studentRouter.use(authenticate);

// ── Profile ──
studentRouter.patch("/profile", ah(async (req, res) => {
  const d = body(req, z.object({
    // Verified identity (full name, father name, CNIC, gender, date of birth) is deliberately NOT editable here — see admin identity correction.
    phone: z.string().max(30).optional(),
    education: z.string().max(2000).optional(), institution: z.string().max(200).optional(), city: z.string().max(100).optional(),
    address: z.string().max(300).optional(), province: z.string().max(100).optional(), postalCode: z.string().max(20).optional(),
    emergencyName: z.string().max(100).optional(), emergencyPhone: z.string().max(30).optional(), additionalInfo: z.string().max(2000).optional(),
    guardianName: z.string().max(100).optional(), guardianPhone: z.string().max(30).optional(),
    preferredMode: z.enum(["ONLINE", "PHYSICAL", "HYBRID"]).optional(),
  }));
  const { phone, ...profile } = d;
  const clean = Object.fromEntries(Object.entries(profile).map(([k, v]) => [k, typeof v === "string" ? stripTags(v) : v]));
  await prisma.user.update({ where: { id: req.user!.id }, data: { phone,
    ...(req.user!.role === "STUDENT" ? { student: { update: clean } } : {}) } });
  res.json({ ok: true });
}));
studentRouter.post("/avatar", uploader("image").single("file"), ah(async (req, res) => {
  if (!req.file) throw badRequest("No file uploaded");
  const url = `/api/files/avatar/${req.file.filename}`;
  await prisma.user.update({ where: { id: req.user!.id }, data: { avatarUrl: url } });
  res.json({ avatarUrl: url });
}));

studentRouter.get("/profile", ah(async (req, res) => {
  const u = await prisma.user.findUniqueOrThrow({ where: { id: req.user!.id }, include: { student: true } });
  const s = u.student;
  res.json({ profile: { fullName: u.fullName, email: u.email, phone: u.phone, avatarUrl: u.avatarUrl, studentCode: s?.studentCode, fatherName: s?.fatherName,
    cnic: s?.cnic ? `*****-*******-${s.cnic.slice(12)}` : null, gender: s?.gender, dateOfBirth: s?.dateOfBirth, approvedAt: s?.reviewedAt,
    address: s?.address, city: s?.city, province: s?.province, postalCode: s?.postalCode, emergencyName: s?.emergencyName, emergencyPhone: s?.emergencyPhone,
    education: s?.education, institution: s?.institution, additionalInfo: s?.additionalInfo } });
}));

// ── Enrollment ──
studentRouter.post("/enroll", ah(async (req, res) => {
  if (req.user!.role !== "STUDENT") throw forbidden("Only students can enroll");
  const d = body(req, z.object({ courseId: z.string().min(1), mode: z.enum(["ONLINE", "PHYSICAL", "HYBRID"]).default("ONLINE"),
    batchId: z.string().optional(), note: z.string().max(500).optional() }));
  const course = await prisma.course.findFirst({ where: { id: d.courseId, status: "PUBLISHED" } });
  if (!course) throw notFound("Course not available");
  if (d.batchId) {
    const b = await prisma.batch.findFirst({ where: { id: d.batchId, courseId: course.id, isActive: true }, include: { _count: { select: { enrollments: { where: { status: { in: ["APPROVED", "ACTIVE"] } } } } } } });
    if (!b) throw badRequest("Batch not available");
    if (b._count.enrollments >= b.capacity) throw badRequest("This batch is full");
  }
  const existing = await prisma.enrollment.findUnique({ where: { userId_courseId: { userId: req.user!.id, courseId: course.id } } });
  if (existing && !["REJECTED", "CANCELLED"].includes(existing.status)) throw badRequest("You have already applied for this course");
  const free = course.isFree || feeCents(course, d.mode) === 0;
  const data = { mode: d.mode, batchId: d.batchId, note: d.note && stripTags(d.note), status: free ? "ACTIVE" as const : "APPLIED" as const };
  const e = existing
    ? await prisma.enrollment.update({ where: { id: existing.id }, data })
    : await prisma.enrollment.create({ data: { ...data, userId: req.user!.id, courseId: course.id } });
  const admins = await prisma.user.findMany({ where: { role: { in: ["SUPER_ADMIN", "ADMIN"] }, status: "ACTIVE" }, select: { id: true } });
  await prisma.notification.createMany({ data: admins.map((a) => ({ userId: a.id, title: "New enrollment application", body: `${course.title}`, link: "/admin/enrollments" })) });
  res.status(201).json({ enrollment: e, requiresPayment: !free });
}));

studentRouter.get("/my-courses", ah(async (req, res) => {
  const enrollments = await prisma.enrollment.findMany({ where: { userId: req.user!.id }, orderBy: { createdAt: "desc" },
    include: { course: { select: { id: true, slug: true, title: true, thumbnailUrl: true, priceCents: true, currency: true } }, batch: { select: { name: true } } } });
  const items = await Promise.all(enrollments.map(async (e) => ({
    ...e, progress: ["ACTIVE", "COMPLETED"].includes(e.status) ? await evaluateCompletion(req.user!.id, e.courseId) : null })));
  res.json({ items });
}));

// ── Protected course content ──
studentRouter.get("/courses/:id/content", ah(async (req, res) => {
  const courseId = idParam(req); await assertCourseAccess(req, courseId);
  const [course, progress] = await Promise.all([
    prisma.course.findUniqueOrThrow({ where: { id: courseId }, select: { id: true, title: true,
      modules: { orderBy: { sortOrder: "asc" }, select: { id: true, title: true, lessons: { orderBy: { sortOrder: "asc" },
        select: { id: true, title: true, type: true, content: true, durationSec: true, videoKey: true } } } },
      materials: { select: { id: true, title: true, mimeType: true, sizeBytes: true } } } }),
    prisma.lessonProgress.findMany({ where: { userId: req.user!.id, lesson: { module: { courseId } } } }),
  ]);
  const modules = course.modules.map((m) => ({ ...m, lessons: m.lessons.map(({ videoKey, ...l }) => ({ ...l, hasVideo: !!videoKey })) }));
  res.json({ course: { ...course, modules }, progress, completion: await evaluateCompletion(req.user!.id, courseId) });
}));

async function lessonCourseId(lessonId: string) {
  const l = await prisma.lesson.findUnique({ where: { id: lessonId }, select: { videoKey: true, module: { select: { courseId: true } } } });
  if (!l) throw notFound(); return l;
}
/** Video is streamed through the API after an enrollment check; supports Range for seeking. */
studentRouter.get("/lessons/:id/video", ah(async (req, res) => {
  const l = await lessonCourseId(idParam(req));
  await assertCourseAccess(req, l.module.courseId);
  if (!l.videoKey) throw notFound("No video for this lesson");
  const p = resolveKey(l.videoKey);
  if (!fs.existsSync(p)) throw notFound("Video file missing");
  const size = fs.statSync(p).size;
  const type = p.endsWith(".webm") ? "video/webm" : "video/mp4";
  const range = req.headers.range;
  res.setHeader("Cache-Control", "private, no-store");
  if (range) {
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    if (!m) throw badRequest("Bad range");
    const start = m[1] ? parseInt(m[1], 10) : 0, end = m[2] ? Math.min(parseInt(m[2], 10), size - 1) : size - 1;
    if (start > end || start >= size) return void res.status(416).set("Content-Range", `bytes */${size}`).end();
    res.status(206).set({ "Content-Range": `bytes ${start}-${end}/${size}`, "Accept-Ranges": "bytes", "Content-Length": end - start + 1, "Content-Type": type });
    fs.createReadStream(p, { start, end }).pipe(res);
  } else {
    res.set({ "Content-Length": size, "Content-Type": type, "Accept-Ranges": "bytes" });
    fs.createReadStream(p).pipe(res);
  }
}));
studentRouter.get("/materials/:id/download", ah(async (req, res) => {
  const m = await prisma.material.findUnique({ where: { id: idParam(req) } }); if (!m) throw notFound();
  await assertCourseAccess(req, m.courseId);
  const p = resolveKey(m.fileKey);
  if (!fs.existsSync(p)) throw notFound("File missing");
  res.download(p, m.title.replace(/[^\w. -]/g, "_"));
}));

studentRouter.post("/lessons/:id/progress", ah(async (req, res) => {
  const lessonId = idParam(req); const l = await lessonCourseId(lessonId);
  await assertCourseAccess(req, l.module.courseId);
  const d = body(req, z.object({ completed: z.boolean().optional(), positionSec: z.number().int().min(0).max(86400).optional() }));
  const p = await prisma.lessonProgress.upsert({
    where: { userId_lessonId: { userId: req.user!.id, lessonId } },
    create: { userId: req.user!.id, lessonId, positionSec: d.positionSec ?? 0, completedAt: d.completed ? new Date() : null },
    update: { ...(d.positionSec !== undefined ? { positionSec: d.positionSec } : {}), ...(d.completed !== undefined ? { completedAt: d.completed ? new Date() : null } : {}) },
  });
  res.json({ progress: p, completion: await evaluateCompletion(req.user!.id, l.module.courseId) });
}));

// ── Assignments ──
studentRouter.get("/courses/:id/assignments", ah(async (req, res) => {
  const courseId = idParam(req); await assertCourseAccess(req, courseId);
  res.json({ items: await prisma.assignment.findMany({ where: { courseId }, include: { submissions: { where: { userId: req.user!.id } } } }) });
}));
studentRouter.post("/assignments/:id/submit", uploader("attachment").single("file"), ah(async (req, res) => {
  const a = await prisma.assignment.findUnique({ where: { id: idParam(req) } }); if (!a) throw notFound();
  await assertCourseAccess(req, a.courseId);
  if (a.dueAt && a.dueAt < new Date()) throw badRequest("The deadline for this assignment has passed");
  const text = req.body.text ? stripTags(String(req.body.text)).slice(0, 10000) : undefined;
  if (!text && !req.file) throw badRequest("Provide text or a file");
  const data = { text, fileKey: req.file ? keyFor("attachment", req.file.filename) : undefined, status: "SUBMITTED" as const, submittedAt: new Date() };
  const s = await prisma.assignmentSubmission.upsert({ where: { assignmentId_userId: { assignmentId: a.id, userId: req.user!.id } },
    create: { ...data, assignmentId: a.id, userId: req.user!.id }, update: data });
  res.status(201).json({ item: s });
}));

// ── Quizzes (correct answers never leave the server before submission) ──
studentRouter.get("/courses/:id/quizzes", ah(async (req, res) => {
  const courseId = idParam(req); await assertCourseAccess(req, courseId);
  const items = await prisma.quiz.findMany({ where: { courseId }, select: { id: true, title: true, passPercent: true, timeLimitMin: true,
    questions: { orderBy: { sortOrder: "asc" }, select: { id: true, type: true, prompt: true, options: true, points: true } },
    attempts: { where: { userId: req.user!.id }, select: { scorePercent: true, passed: true, createdAt: true }, orderBy: { createdAt: "desc" } } } });
  res.json({ items });
}));
studentRouter.post("/quizzes/:id/attempt", ah(async (req, res) => {
  const quiz = await prisma.quiz.findUnique({ where: { id: idParam(req) }, include: { questions: true } }); if (!quiz) throw notFound();
  await assertCourseAccess(req, quiz.courseId);
  const { answers } = body(req, z.object({ answers: z.record(z.string(), z.array(z.number().int().min(0))) }));
  let got = 0, max = 0;
  for (const q of quiz.questions) {
    max += q.points;
    const given = [...new Set(answers[q.id] ?? [])].sort().join(",");
    const right = [...(q.correct as number[])].sort().join(",");
    if (given === right) got += q.points;
  }
  const scorePercent = max ? Math.round((got / max) * 100) : 0;
  const attempt = await prisma.quizAttempt.create({ data: { quizId: quiz.id, userId: req.user!.id, answers, scorePercent, passed: scorePercent >= quiz.passPercent } });
  res.status(201).json({ scorePercent, passed: attempt.passed, passPercent: quiz.passPercent });
}));

// ── Payments ──
studentRouter.get("/payment-methods", ah(async (_req, res) => {
  res.json({ items: await prisma.paymentMethod.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }) });
}));
studentRouter.post("/payments", uploader("proof").single("proof"), ah(async (req, res) => {
  const d = body(req, z.object({ enrollmentId: z.string().min(1), methodId: z.string().min(1), transactionRef: z.string().max(100).optional() }));
  const e = await prisma.enrollment.findFirst({ where: { id: d.enrollmentId, userId: req.user!.id }, include: { course: true } });
  if (!e) throw notFound("Enrollment not found");
  const m = await prisma.paymentMethod.findFirst({ where: { id: d.methodId, isActive: true } });
  if (!m) throw badRequest("Payment method unavailable");
  if (await prisma.payment.count({ where: { enrollmentId: e.id, status: { in: ["PENDING", "VERIFIED"] } } })) throw badRequest("A payment is already pending or verified for this enrollment");
  // Amount comes from the course price on the server, never from the client
  const p = await prisma.payment.create({ data: { enrollmentId: e.id, userId: req.user!.id, methodId: m.id, amountCents: feeCents(e.course, e.mode),
    currency: e.course.currency, transactionRef: d.transactionRef && stripTags(d.transactionRef), proofKey: req.file ? keyFor("proof", req.file.filename) : undefined } });
  res.status(201).json({ item: p });
}));
studentRouter.get("/payments", ah(async (req, res) => {
  res.json({ items: await prisma.payment.findMany({ where: { userId: req.user!.id }, orderBy: { createdAt: "desc" },
    select: { id: true, amountCents: true, currency: true, status: true, transactionRef: true, createdAt: true, adminNote: true,
      method: { select: { label: true } }, enrollment: { select: { course: { select: { title: true } } } } } }) });
}));
studentRouter.post("/payments/:id/refund-request", ah(async (req, res) => {
  const id = idParam(req); const { reason } = body(req, z.object({ reason: z.string().min(5).max(500) }));
  const p = await prisma.payment.findFirst({ where: { id, userId: req.user!.id, status: "VERIFIED" } });
  if (!p) throw badRequest("Only verified payments can be refunded");
  await prisma.payment.update({ where: { id }, data: { status: "REFUND_REQUESTED", refundReason: stripTags(reason) } });
  res.json({ ok: true });
}));

// ── Certificates ──
studentRouter.post("/courses/:id/certificate", ah(async (req, res) => {
  const courseId = idParam(req); await assertCourseAccess(req, courseId);
  const c = await evaluateCompletion(req.user!.id, courseId);
  if (!c.eligible) throw badRequest(`Complete at least ${c.required}% of the course (you are at ${c.percent}%) to receive your certificate`);
  // Certificates are issued only by an authorised admin (father name, consent and identity details are verified there).
  const existing = await prisma.certificate.findFirst({ where: { userId: req.user!.id, courseId, revokedAt: null } });
  if (existing) return void res.json({ certificate: existing });
  throw badRequest("You have met the completion requirement. Your certificate will be issued by the academy administration — you will be notified when it is ready.");
}));
studentRouter.get("/certificates", ah(async (req, res) => {
  res.json({ items: await prisma.certificate.findMany({ where: { userId: req.user!.id, revokedAt: null }, include: { course: { select: { title: true } } } }) });
}));
studentRouter.get("/certificates/:id/pdf", ah(async (req, res) => {
  const c = await prisma.certificate.findUnique({ where: { id: idParam(req) } });
  if (!c || (c.userId !== req.user!.id && !["SUPER_ADMIN", "ADMIN"].includes(req.user!.role))) throw notFound();
  if (c.revokedAt) throw badRequest("Certificate revoked");
  const pdf = await renderCertificatePdf(c.id);
  res.set({ "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${c.code}.pdf"` }).send(pdf);
}));

// ── Attendance & notifications ──
studentRouter.get("/attendance", ah(async (req, res) => {
  res.json({ items: await prisma.attendance.findMany({ where: { userId: req.user!.id }, orderBy: { session: { scheduledAt: "desc" } },
    select: { status: true, joinedAt: true, session: { select: { title: true, scheduledAt: true, course: { select: { title: true } } } } } }) });
}));
studentRouter.get("/notifications", ah(async (req, res) => {
  res.json({ items: await prisma.notification.findMany({ where: { userId: req.user!.id }, orderBy: { createdAt: "desc" }, take: 50 }) });
}));
studentRouter.post("/notifications/read", ah(async (req, res) => {
  await prisma.notification.updateMany({ where: { userId: req.user!.id, readAt: null }, data: { readAt: new Date() } });
  res.json({ ok: true });
}));
