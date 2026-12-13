import { Router } from "express";
import fs from "node:fs";
import { z } from "zod";
import { prisma } from "../db";
import { ah } from "../lib/async";
import { audit } from "../lib/audit";
import { badRequest, notFound } from "../lib/errors";
import { issueCertificate, maskCnic, newCertCode, renderCertificatePdf } from "../lib/certificates";
import { parseVideoUrl, slugify } from "../lib/gallery";
import { stripTags } from "../lib/security";
import { assertRealType, keyFor, resolveKey, uploader } from "../lib/storage";
import { authenticate, staff } from "../middleware/auth";
import { body, idParam, query } from "../middleware/validate";

/** Certificate management + gallery management. Every route requires an authenticated Admin / Super Admin. */
export const adminExtra = Router();
adminExtra.use(authenticate, staff);

const cnicSchema = z.string().trim().transform((v) => v.replace(/\D/g, "")).refine((d) => d.length === 13, "CNIC must have 13 digits")
  .transform((d) => `${d.slice(0, 5)}-${d.slice(5, 12)}-${d.slice(12)}`);
const listView = (c: any) => ({ id: c.id, code: c.code, student: c.user.fullName, email: c.user.email, course: c.course.title, issuedAt: c.issuedAt,
  status: c.revokedAt ? "REVOKED" : "ISSUED", revokedAt: c.revokedAt, revokedReason: c.revokedReason, batchName: c.batchName, durationText: c.durationText,
  hasPhoto: !!c.photoKey, publicConsent: c.publicConsent, maskedCnic: maskCnic(c.cnic), reissuedFromId: c.reissuedFromId });

// ───────── Certificates ─────────
adminExtra.get("/certificates", ah(async (req, res) => {
  const q = query(req, z.object({ q: z.string().max(100).optional(), status: z.enum(["ISSUED", "REVOKED"]).optional(), page: z.coerce.number().int().min(1).default(1) }));
  const where = { ...(q.status === "ISSUED" ? { revokedAt: null } : q.status === "REVOKED" ? { revokedAt: { not: null } } : {}),
    ...(q.q ? { OR: [{ code: { contains: q.q.toUpperCase() } }, { user: { fullName: { contains: q.q } } }] } : {}) };
  const [rows, total] = await Promise.all([
    prisma.certificate.findMany({ where, orderBy: { issuedAt: "desc" }, skip: (q.page - 1) * 25, take: 25, include: { user: { select: { fullName: true, email: true } }, course: { select: { title: true } } } }),
    prisma.certificate.count({ where })]);
  res.json({ items: rows.map(listView), total });
}));

/** Real enrollments that can receive a certificate (no active certificate yet). Nothing is invented. */
adminExtra.get("/certificates/candidates", ah(async (req, res) => {
  const q = query(req, z.object({ q: z.string().max(100).optional() }));
  const rows = await prisma.enrollment.findMany({
    where: { status: { in: ["APPROVED", "ACTIVE", "COMPLETED"] }, ...(q.q ? { user: { fullName: { contains: q.q } } } : {}) },
    orderBy: { createdAt: "desc" }, take: 200,
    include: { user: { select: { id: true, fullName: true, student: { select: { studentCode: true, guardianName: true, fatherName: true, cnic: true } } } }, course: { select: { id: true, title: true, durationWeeks: true } }, batch: { select: { name: true } } } });
  const have = await prisma.certificate.findMany({ where: { revokedAt: null, OR: rows.map((r) => ({ userId: r.userId, courseId: r.courseId })) }, select: { userId: true, courseId: true } });
  const taken = new Set(have.map((h) => `${h.userId}:${h.courseId}`));
  res.json({ items: rows.filter((r) => !taken.has(`${r.userId}:${r.courseId}`)).map((r) => ({ enrollmentId: r.id, status: r.status, student: r.user.fullName, studentCode: r.user.student?.studentCode,
    suggestedFatherName: r.user.student?.fatherName ?? r.user.student?.guardianName ?? "", suggestedCnic: r.user.student?.cnic ?? "", course: r.course.title, duration: r.course.durationWeeks ? `${r.course.durationWeeks} weeks` : "", batch: r.batch?.name ?? "" })) });
}));

adminExtra.post("/certificates/issue", ah(async (req, res) => {
  const d = body(req, z.object({ enrollmentId: z.string(), fatherName: z.string().trim().min(2).max(100), cnic: cnicSchema.optional().or(z.literal("").transform(() => undefined)),
    publicConsent: z.boolean().default(false), durationText: z.string().trim().max(60).optional() }));
  const enr = await prisma.enrollment.findUnique({ where: { id: d.enrollmentId } });
  if (!enr || !["APPROVED", "ACTIVE", "COMPLETED"].includes(enr.status)) throw badRequest("Select a valid enrolled student");
  if (await prisma.certificate.count({ where: { userId: enr.userId, courseId: enr.courseId, revokedAt: null } })) throw badRequest("An active certificate already exists for this student and course");
  const c = await issueCertificate(enr.userId, enr.courseId, { fatherName: stripTags(d.fatherName), cnic: d.cnic, publicConsent: d.publicConsent, durationText: d.durationText || undefined, issuedById: req.user!.id });
  await audit(req, "certificate.issue", "Certificate", c.id, { code: c.code });
  res.status(201).json({ item: { id: c.id, code: c.code } });
}));

adminExtra.get("/certificates/:id", ah(async (req, res) => {
  const c = await prisma.certificate.findUnique({ where: { id: idParam(req) }, include: { user: { select: { fullName: true, email: true } }, course: { select: { title: true } } } });
  if (!c) throw notFound("Certificate not found");
  await audit(req, "certificate.view_details", "Certificate", c.id); // full CNIC is staff-only and access is logged
  res.json({ item: { ...listView(c), fatherName: c.fatherName, cnic: c.cnic } });
}));
adminExtra.patch("/certificates/:id", ah(async (req, res) => {
  const d = body(req, z.object({ fatherName: z.string().trim().min(2).max(100).optional(), cnic: cnicSchema.optional().or(z.literal("").transform(() => null)), publicConsent: z.boolean().optional(),
    durationText: z.string().trim().max(60).optional() }));
  const c = await prisma.certificate.update({ where: { id: idParam(req) }, data: { ...d, ...(d.fatherName ? { fatherName: stripTags(d.fatherName) } : {}) } });
  await audit(req, "certificate.update", "Certificate", c.id); res.json({ ok: true });
}));
adminExtra.post("/certificates/:id/photo", uploader("certphoto").single("file"), ah(async (req, res) => {
  if (!req.file) throw badRequest("No file uploaded");
  assertRealType(req.file, "certphoto");
  const id = idParam(req);
  if (!(await prisma.certificate.count({ where: { id } }))) { fs.rmSync(req.file.path, { force: true }); throw notFound("Certificate not found"); }
  await prisma.certificate.update({ where: { id }, data: { photoKey: keyFor("certphoto", req.file.filename) } });
  await audit(req, "certificate.photo", "Certificate", id); res.json({ ok: true });
}));
adminExtra.post("/certificates/:id/revoke", ah(async (req, res) => {
  const { reason } = body(req, z.object({ reason: z.string().trim().min(3).max(300) }));
  await prisma.certificate.update({ where: { id: idParam(req) }, data: { revokedAt: new Date(), revokedReason: stripTags(reason) } });
  await audit(req, "certificate.revoke", "Certificate", idParam(req)); res.json({ ok: true });
}));
/** Reissue: the old certificate is revoked (its ID stops verifying) and a new one with a new ID/QR replaces it. */
adminExtra.post("/certificates/:id/reissue", ah(async (req, res) => {
  const old = await prisma.certificate.findUnique({ where: { id: idParam(req) } });
  if (!old) throw notFound("Certificate not found");
  const n = await prisma.$transaction(async (tx) => {
    if (!old.revokedAt) await tx.certificate.update({ where: { id: old.id }, data: { revokedAt: new Date(), revokedReason: "Reissued" } });
    return tx.certificate.create({ data: { code: newCertCode(), userId: old.userId, courseId: old.courseId, templateId: old.templateId, fatherName: old.fatherName, cnic: old.cnic,
      photoKey: old.photoKey, publicConsent: old.publicConsent, durationText: old.durationText, batchName: old.batchName, issuedById: req.user!.id, reissuedFromId: old.id } });
  });
  await audit(req, "certificate.reissue", "Certificate", n.id, { from: old.id });
  res.status(201).json({ item: { id: n.id, code: n.code } });
}));
adminExtra.get("/certificates/:id/pdf", ah(async (req, res) => {
  const { design, download } = query(req, z.object({ design: z.enum(["classic", "modern"]).default("classic"), download: z.coerce.boolean().optional() }));
  const c = await prisma.certificate.findUnique({ where: { id: idParam(req) }, select: { id: true, code: true } });
  if (!c) throw notFound("Certificate not found");
  const pdf = await renderCertificatePdf(c.id, design);
  res.set({ "Content-Type": "application/pdf", "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${c.code}.pdf"`, "Cache-Control": "no-store" }).send(pdf);
}));
adminExtra.get("/certificates/:id/photo", ah(async (req, res) => {
  const c = await prisma.certificate.findUnique({ where: { id: idParam(req) }, select: { photoKey: true } });
  if (!c?.photoKey) throw notFound("No photo");
  res.set("Cache-Control", "private, no-store").sendFile(resolveKey(c.photoKey));
}));

// ───────── Gallery ─────────
adminExtra.get("/gallery/categories", ah(async (_q, res) => res.json({ items: await prisma.galleryCategory.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { items: true } } } }) })));
adminExtra.post("/gallery/categories", ah(async (req, res) => {
  const d = body(req, z.object({ name: z.string().trim().min(2).max(60), sortOrder: z.coerce.number().int().default(0) }));
  const slug = slugify(d.name);
  if (await prisma.galleryCategory.count({ where: { slug } })) throw badRequest("A category with that name already exists");
  res.status(201).json({ item: await prisma.galleryCategory.create({ data: { name: stripTags(d.name), slug, sortOrder: d.sortOrder } }) });
}));
adminExtra.patch("/gallery/categories/:id", ah(async (req, res) => {
  const d = body(req, z.object({ name: z.string().trim().min(2).max(60).optional(), sortOrder: z.coerce.number().int().optional() }));
  res.json({ item: await prisma.galleryCategory.update({ where: { id: idParam(req) }, data: { ...d, ...(d.name ? { name: stripTags(d.name) } : {}) } }) });
}));
adminExtra.delete("/gallery/categories/:id", ah(async (req, res) => {
  if (await prisma.galleryItem.count({ where: { categoryId: idParam(req) } })) throw badRequest("Move or delete this category's items first");
  await prisma.galleryCategory.delete({ where: { id: idParam(req) } }); res.json({ ok: true });
}));

const bool = z.union([z.boolean(), z.enum(["true", "false"]).transform((v) => v === "true")]);
adminExtra.get("/gallery/items", ah(async (_q, res) => res.json({ items: await prisma.galleryItem.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], include: { category: { select: { name: true } } } }) })));
adminExtra.post("/gallery/items", uploader("gallery").single("file"), ah(async (req, res) => {
  const drop = () => req.file && fs.rmSync(req.file.path, { force: true });
  try {
    const d = body(req, z.object({ title: z.string().trim().min(2).max(120), description: z.string().trim().max(500).optional(), categoryId: z.string(), type: z.enum(["IMAGE", "VIDEO"]),
      videoUrl: z.string().trim().max(300).optional(), isPublished: bool.default(false), sortOrder: z.coerce.number().int().default(0) }));
    if (!(await prisma.galleryCategory.count({ where: { id: d.categoryId } }))) throw badRequest("Choose a valid category");
    let fileKey: string | null = null, mimeType: string | null = null, videoUrl: string | null = null;
    if (req.file) {
      const real = assertRealType(req.file, "gallery");
      if (d.type === "IMAGE" && !real.startsWith("image/")) throw badRequest("Choose an image file");
      if (d.type === "VIDEO" && !real.startsWith("video/")) throw badRequest("Choose an MP4 or WebM video");
      fileKey = keyFor("gallery", req.file.filename); mimeType = real;
    } else if (d.type === "VIDEO" && d.videoUrl) {
      if (!parseVideoUrl(d.videoUrl)) throw badRequest("Only https YouTube or Vimeo links are supported");
      videoUrl = d.videoUrl;
    } else throw badRequest(d.type === "IMAGE" ? "Upload an image" : "Upload a video file or paste a YouTube / Vimeo link");
    const item = await prisma.galleryItem.create({ data: { title: stripTags(d.title), description: d.description ? stripTags(d.description) : null, categoryId: d.categoryId, type: d.type, fileKey, mimeType, videoUrl, isPublished: d.isPublished, sortOrder: d.sortOrder } });
    await audit(req, "gallery.create", "GalleryItem", item.id); res.status(201).json({ item });
  } catch (e) { drop(); throw e; }
}));
adminExtra.patch("/gallery/items/:id", ah(async (req, res) => {
  const d = body(req, z.object({ title: z.string().trim().min(2).max(120).optional(), description: z.string().trim().max(500).nullable().optional(), categoryId: z.string().optional(),
    isPublished: z.boolean().optional(), sortOrder: z.coerce.number().int().optional(), videoUrl: z.string().trim().max(300).optional() }));
  if (d.videoUrl && !parseVideoUrl(d.videoUrl)) throw badRequest("Only https YouTube or Vimeo links are supported");
  const item = await prisma.galleryItem.update({ where: { id: idParam(req) }, data: { ...d, ...(d.title ? { title: stripTags(d.title) } : {}), ...(d.description ? { description: stripTags(d.description) } : {}) } });
  await audit(req, "gallery.update", "GalleryItem", item.id); res.json({ item });
}));
adminExtra.delete("/gallery/items/:id", ah(async (req, res) => {
  const item = await prisma.galleryItem.delete({ where: { id: idParam(req) } });
  if (item.fileKey) fs.rmSync(resolveKey(item.fileKey), { force: true });
  await audit(req, "gallery.delete", "GalleryItem", item.id); res.json({ ok: true });
}));
adminExtra.get("/gallery/items/:id/file", ah(async (req, res) => { // staff preview, including unpublished
  const item = await prisma.galleryItem.findUnique({ where: { id: idParam(req) } });
  if (!item?.fileKey) throw notFound("No file");
  res.set("Cache-Control", "private, no-store").sendFile(resolveKey(item.fileKey));
}));

// ── Public admission applications (staff only) ──
adminExtra.get("/applications", ah(async (req, res) => {
  const { status } = query(req, z.object({ status: z.enum(["NEW", "CONTACTED", "APPROVED", "REJECTED"]).optional() }));
  res.json({ items: await prisma.admissionApplication.findMany({ where: status ? { status } : {}, orderBy: { createdAt: "desc" }, take: 300,
    include: { course: { select: { title: true, slug: true } }, batch: { select: { name: true } } } }) });
}));
adminExtra.post("/applications/:id/status", ah(async (req, res) => {
  const id = idParam(req);
  const d = body(req, z.object({ status: z.enum(["NEW", "CONTACTED", "APPROVED", "REJECTED"]), staffNote: z.string().max(1000).optional() }));
  const a = await prisma.admissionApplication.update({ where: { id }, data: { status: d.status, ...(d.staffNote !== undefined ? { staffNote: stripTags(d.staffNote) } : {}) } });
  await audit(req, `application.${d.status.toLowerCase()}`, "AdmissionApplication", id);
  res.json({ item: a });
}));
