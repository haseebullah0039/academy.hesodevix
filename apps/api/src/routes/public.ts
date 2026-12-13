import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { prisma } from "../db";
import { ah } from "../lib/async";
import { badRequest, notFound } from "../lib/errors";
import { stripTags } from "../lib/security";
import { body, query } from "../middleware/validate";
import { sendMail } from "../lib/mailer";
import { maskCnic } from "../lib/certificates";
import { parseVideoUrl } from "../lib/gallery";
import { resolveKey } from "../lib/storage";
import { cardUpcomingBatches, courseCard, courseDetailSelect, shapeCourseDetail } from "../lib/course-public";

export const publicRouter = Router();



publicRouter.get("/categories", ah(async (_req, res) => {
  const items = await prisma.category.findMany({
    where: { status: "PUBLISHED" }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, slug: true, name: true, description: true, icon: true, parentId: true,
      _count: { select: { courses: { where: { status: "PUBLISHED" } } } } },
  });
  res.json({ items });
}));

publicRouter.get("/courses", ah(async (req, res) => {
  const q = query(req, z.object({
    category: z.string().max(80).optional(), q: z.string().max(100).optional(),
    mode: z.enum(["ONLINE", "PHYSICAL", "HYBRID"]).optional(),
    level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).optional(),
    page: z.coerce.number().int().min(1).default(1), pageSize: z.coerce.number().int().min(1).max(100).default(12),
  }));
  const where = {
    status: "PUBLISHED" as const,
    ...(q.category ? { category: { slug: q.category } } : {}),
    ...(q.mode ? { mode: { in: [q.mode, "HYBRID" as const] } } : {}),
    ...(q.level ? { level: q.level } : {}),
    ...(q.q ? { OR: [{ title: { contains: q.q } }, { subtitle: { contains: q.q } }] } : {}),
  };
  const [items, total] = await Promise.all([
    prisma.course.findMany({ where, select: { ...courseCard, _count: { select: cardUpcomingBatches() } }, orderBy: [{ category: { sortOrder: "asc" } }, { createdAt: "desc" }], skip: (q.page - 1) * q.pageSize, take: q.pageSize }),
    prisma.course.count({ where }),
  ]);
  res.json({ items: items.map(({ _count, ...c }) => ({ ...c, openBatches: _count.batches })), total, page: q.page, pageSize: q.pageSize });
}));

publicRouter.get("/courses/:slug", ah(async (req, res) => {
  const c = await prisma.course.findFirst({ where: { slug: String(req.params.slug), status: "PUBLISHED" }, select: courseDetailSelect() });
  if (!c) throw notFound("Course not found");
  res.json({ course: shapeCourseDetail(c) });
}));


publicRouter.get("/instructors", ah(async (_req, res) => {
  const items = await prisma.instructorProfile.findMany({
    where: { isPublic: true, user: { status: "ACTIVE" } }, orderBy: { sortOrder: "asc" },
    select: { id: true, slug: true, designation: true, bio: true, expertise: true, portfolioUrl: true, socialLinks: true,
      user: { select: { fullName: true, avatarUrl: true } } },
  });
  res.json({ items });
}));

publicRouter.get("/faqs", ah(async (_req, res) => {
  res.json({ items: await prisma.faq.findMany({ where: { isPublished: true }, orderBy: { sortOrder: "asc" } }) });
}));

publicRouter.get("/testimonials", ah(async (_req, res) => {
  // Only genuine, verified and explicitly published reviews are ever returned
  res.json({ items: await prisma.testimonial.findMany({ where: { isPublished: true, isVerified: true },
    select: { id: true, name: true, role: true, quote: true } }) });
}));

publicRouter.get("/banners", ah(async (_req, res) => {
  res.json({ items: await prisma.banner.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }) });
}));

const PUBLIC_SETTINGS = ["academy.name", "academy.tagline", "academy.contactEmail", "academy.phone", "academy.address",
  "affiliate.enabled", "social.links"];
publicRouter.get("/settings", ah(async (_req, res) => {
  const rows = await prisma.setting.findMany({ where: { key: { in: PUBLIC_SETTINGS } } });
  res.json({ settings: Object.fromEntries(rows.map((r) => [r.key, r.value])) });
}));

publicRouter.get("/seo", ah(async (req, res) => {
  const { path } = query(req, z.object({ path: z.string().max(200) }));
  res.json({ seo: await prisma.pageSeo.findUnique({ where: { path } }) });
}));

const contactLimiter = rateLimit({ windowMs: 60 * 60_000, limit: 5, message: { error: "Too many messages, try again later" } });
publicRouter.post("/contact", contactLimiter, ah(async (req, res) => {
  const d = body(req, z.object({
    name: z.string().trim().min(2).max(100), email: z.string().trim().email().max(200),
    phone: z.string().trim().max(30).optional(), message: z.string().trim().min(10).max(3000),
  }));
  const m = await prisma.contactMessage.create({ data: { name: stripTags(d.name), email: d.email, phone: d.phone, message: stripTags(d.message) } });
  const to = (await prisma.setting.findUnique({ where: { key: "academy.contactEmail" } }))?.value;
  await sendMail(typeof to === "string" ? to : "contact@hesodevixstudio.com", "New contact message",
    `<p>${stripTags(d.name)} (${d.email}) wrote:</p><p>${stripTags(d.message).replace(/\n/g, "<br>")}</p>`).catch(() => {});
  res.status(201).json({ ok: true, id: m.id });
}));

const applyLimiter = rateLimit({ windowMs: 60 * 60_000, limit: 10, message: { error: "Too many applications from this connection. Please try again later or contact us on WhatsApp." } });
/** Public admission application: no login. Validates the course, learning mode and batch on the server. */
publicRouter.post("/applications", applyLimiter, ah(async (req, res) => {
  const d = body(req, z.object({
    courseId: z.string().max(40).optional(), batchId: z.string().max(40).optional(), mode: z.enum(["ONLINE", "PHYSICAL"]).optional(),
    fullName: z.string().trim().min(2).max(100), email: z.string().trim().email().max(200), phone: z.string().trim().min(7).max(30),
    city: z.string().trim().max(100).optional(), education: z.string().trim().max(200).optional(), note: z.string().trim().max(1500).optional(),
  }));
  let course: { id: string; title: string; mode: string; admissionsOpen: boolean } | null = null;
  if (d.courseId) {
    course = await prisma.course.findFirst({ where: { id: d.courseId, status: "PUBLISHED" }, select: { id: true, title: true, mode: true, admissionsOpen: true } });
    if (!course) throw notFound("Course not available");
    if (!course.admissionsOpen) throw badRequest("Admissions for this course are currently closed. Please contact us on WhatsApp.");
    if (d.mode && course.mode !== "HYBRID" && course.mode !== d.mode) throw badRequest(`This course is only offered ${course.mode === "ONLINE" ? "online" : "as physical classes"}`);
  }
  let batchName: string | null = null;
  if (d.batchId) {
    if (!course) throw badRequest("Select a course before choosing a batch");
    const b = await prisma.batch.findFirst({ where: { id: d.batchId, courseId: course.id, isActive: true },
      select: { name: true, mode: true, capacity: true, _count: { select: { enrollments: { where: { status: { in: ["APPROVED", "ACTIVE"] } } } } } } });
    if (!b) throw badRequest("Batch not available");
    if (d.mode && b.mode !== "HYBRID" && b.mode !== d.mode) throw badRequest("This batch is for a different learning mode");
    if (b._count.enrollments >= b.capacity) throw badRequest("This batch is full. Please choose another batch or contact us.");
    batchName = b.name;
  }
  const a = await prisma.admissionApplication.create({ data: { courseId: course?.id, batchId: d.batchId, mode: d.mode,
    fullName: stripTags(d.fullName), email: d.email, phone: stripTags(d.phone), city: d.city && stripTags(d.city), education: d.education && stripTags(d.education), note: d.note && stripTags(d.note) } });
  const admins = await prisma.user.findMany({ where: { role: { in: ["SUPER_ADMIN", "ADMIN"] }, status: "ACTIVE" }, select: { id: true } });
  await prisma.notification.createMany({ data: admins.map((u) => ({ userId: u.id, title: "New admission application", body: `${a.fullName} — ${course?.title ?? "general enquiry"}`, link: "/admin/applications" })) }).catch(() => {});
  const to = (await prisma.setting.findUnique({ where: { key: "academy.contactEmail" } }))?.value;
  await sendMail(typeof to === "string" ? to : "contact@hesodevixstudio.com", "New admission application",
    `<p><b>${a.fullName}</b> (${a.email}, ${a.phone}) applied.</p><p>Course: ${course?.title ?? "—"}<br>Mode: ${d.mode ?? "—"}<br>Batch: ${batchName ?? "—"}<br>City: ${a.city ?? "—"}<br>Education: ${a.education ?? "—"}</p>${a.note ? `<p>${a.note}</p>` : ""}`).catch(() => {});
  res.status(201).json({ ok: true, id: a.id });
}));

/** Backend verification. Only approved fields are returned; photo / father name / masked CNIC only with the student's consent; revoked certificates expose nothing personal. */
const verifyLimiter = rateLimit({ windowMs: 60_000, limit: 30, standardHeaders: true, legacyHeaders: false, message: { error: "Too many verification attempts. Please wait a minute." } });
publicRouter.get("/certificates/:code", verifyLimiter, ah(async (req, res) => {
  res.set("Cache-Control", "no-store");
  const code = String(req.params.code).trim().toUpperCase();
  const c = /^[A-Z0-9-]{6,40}$/.test(code) ? await prisma.certificate.findUnique({ where: { code }, include: { user: { select: { fullName: true } }, course: { select: { title: true } } } }) : null;
  if (!c) return void res.status(404).json({ status: "NOT_FOUND", error: "No certificate found with that ID" });
  if (c.revokedAt) return void res.json({ status: "REVOKED", certificate: { code: c.code, revokedAt: c.revokedAt } });
  res.json({ status: "VALID", certificate: { code: c.code, student: c.user.fullName, course: c.course.title, duration: c.durationText, batch: c.batchName, issuedAt: c.issuedAt,
    ...(c.publicConsent ? { fatherName: c.fatherName, maskedCnic: maskCnic(c.cnic), photoUrl: c.photoKey ? `/api/public/certificates/${c.code}/photo` : null } : {}) } });
}));
publicRouter.get("/certificates/:code/photo", verifyLimiter, ah(async (req, res) => {
  const c = await prisma.certificate.findUnique({ where: { code: String(req.params.code).toUpperCase() }, select: { photoKey: true, publicConsent: true, revokedAt: true } });
  if (!c?.photoKey || !c.publicConsent || c.revokedAt) throw notFound("No photo");
  res.set({ "Cache-Control": "no-store", "Cross-Origin-Resource-Policy": "same-site" }).sendFile(resolveKey(c.photoKey));
}));

// ── Gallery (published items only) ──
const galleryView = (g: any) => { const v = g.videoUrl ? parseVideoUrl(g.videoUrl) : null;
  return { id: g.id, title: g.title, description: g.description, type: g.type, category: { slug: g.category.slug, name: g.category.name }, createdAt: g.createdAt,
    src: g.fileKey ? `/api/public/gallery/${g.id}/file` : null, mime: g.mimeType, embedUrl: v?.embedUrl ?? null, thumb: v?.thumb ?? null }; };
publicRouter.get("/gallery/categories", ah(async (_q, res) => {
  const cats = await prisma.galleryCategory.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { items: { where: { isPublished: true } } } } } });
  res.json({ items: cats.map((c) => ({ slug: c.slug, name: c.name, count: c._count.items })) });
}));
publicRouter.get("/gallery", ah(async (_q, res) => {
  const rows = await prisma.galleryItem.findMany({ where: { isPublished: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], take: 200, include: { category: { select: { slug: true, name: true } } } });
  res.json({ items: rows.map(galleryView) });
}));
publicRouter.get("/gallery/:id/file", ah(async (req, res) => {
  const g = await prisma.galleryItem.findUnique({ where: { id: String(req.params.id) }, select: { fileKey: true, isPublished: true } });
  if (!g?.fileKey || !g.isPublished) throw notFound("Not found");
  res.set({ "Cross-Origin-Resource-Policy": "cross-origin", "Cache-Control": "public, max-age=300" }).sendFile(resolveKey(g.fileKey));
}));

/** Upcoming/active batches with real timings. Only public-safe fields; seat count is derived, no student data. */
publicRouter.get("/batches", ah(async (_req, res) => {
  const rows = await prisma.batch.findMany({
    where: { isActive: true, course: { status: "PUBLISHED" }, OR: [{ endDate: null }, { endDate: { gte: new Date() } }] },
    orderBy: { startDate: "asc" }, take: 12,
    select: { id: true, name: true, mode: true, startDate: true, capacity: true, course: { select: { slug: true, title: true } },
      classroom: { select: { name: true } }, schedules: { select: { weekday: true, startTime: true, endTime: true }, orderBy: { weekday: "asc" } },
      _count: { select: { enrollments: { where: { status: { in: ["APPROVED", "ACTIVE"] } } } } } },
  });
  res.json({ items: rows.map(({ _count, capacity, ...b }) => ({ ...b, seatsLeft: Math.max(0, capacity - _count.enrollments) })) });
}));
