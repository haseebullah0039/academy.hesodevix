import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db";
import { ah } from "../lib/async";
import { audit } from "../lib/audit";
import { assertCourseManage, slugify } from "../lib/access";
import { badRequest, notFound } from "../lib/errors";
import { courseDetailSelect, shapeCourseDetail } from "../lib/course-public";
import { keyFor, uploader } from "../lib/storage";
import { stripTags } from "../lib/security";
import { authenticate, isStaff, staff, staffOrInstructor } from "../middleware/auth";
import { body, idParam } from "../middleware/validate";

export const catalogAdmin = Router();
catalogAdmin.use(authenticate, staffOrInstructor);

// ── Categories (staff only) ──
const catSchema = z.object({
  name: z.string().trim().min(2).max(80), description: z.string().max(500).optional(), icon: z.string().max(40).optional(),
  sortOrder: z.number().int().default(0), status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("PUBLISHED"),
  parentId: z.string().nullable().optional(),
});
catalogAdmin.get("/categories", staff, ah(async (_q, res) => {
  res.json({ items: await prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], include: { _count: { select: { courses: true } } } }) });
}));
catalogAdmin.post("/categories", staff, ah(async (req, res) => {
  const d = body(req, catSchema);
  const c = await prisma.category.create({ data: { ...d, slug: slugify(d.name) } });
  await audit(req, "category.create", "Category", c.id);
  res.status(201).json({ item: c });
}));
catalogAdmin.patch("/categories/:id", staff, ah(async (req, res) => {
  const id = idParam(req);
  const c = await prisma.category.update({ where: { id }, data: body(req, catSchema.partial()) });
  await audit(req, "category.update", "Category", id);
  res.json({ item: c });
}));
catalogAdmin.delete("/categories/:id", staff, ah(async (req, res) => {
  const id = idParam(req);
  if (await prisma.course.count({ where: { categoryId: id } })) throw badRequest("Category still has courses. Archive it instead.");
  await prisma.category.delete({ where: { id } });
  await audit(req, "category.delete", "Category", id);
  res.json({ ok: true });
}));

// ── Courses ──
const courseSchema = z.object({
  title: z.string().trim().min(3).max(140), subtitle: z.string().max(240).optional(),
  description: z.string().min(10).max(10000), outcomes: z.array(z.string().max(200)).max(20).default([]),
  requirements: z.array(z.string().max(200)).max(20).default([]), thumbnailUrl: z.string().max(500).optional(),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).default("BEGINNER"),
  mode: z.enum(["ONLINE", "PHYSICAL", "HYBRID"]).default("HYBRID"),
  durationWeeks: z.number().int().min(1).max(200).optional(), priceCents: z.number().int().min(0).default(0),
  currency: z.string().length(3).default("PKR"), isFree: z.boolean().default(false),
  categoryId: z.string().min(1), instructorId: z.string().nullable().optional(),
  completionPercent: z.number().int().min(1).max(100).default(80), requireQuizzesPassed: z.boolean().default(false),
  seoTitle: z.string().max(70).optional(), seoDescription: z.string().max(170).optional(),
  totalDays: z.number().int().min(1).max(2000).nullable().optional(), classesPerWeek: z.number().int().min(1).max(14).nullable().optional(),
  classMinutes: z.number().int().min(10).max(720).nullable().optional(), audience: z.string().max(2000).nullable().optional(),
  tools: z.array(z.string().max(120)).max(30).optional(), highlights: z.array(z.string().max(120)).max(8).optional(),
  faqs: z.array(z.object({ question: z.string().trim().min(3).max(240), answer: z.string().trim().min(3).max(2000) })).max(30).optional(),
  admissionsOpen: z.boolean().optional(), isProgram: z.boolean().optional(),
  onlinePriceCents: z.number().int().min(0).nullable().optional(), physicalPriceCents: z.number().int().min(0).nullable().optional(),
});

catalogAdmin.get("/courses", ah(async (req, res) => {
  const where = isStaff(req.user!.role) ? {} : { instructor: { userId: req.user!.id } };
  res.json({ items: await prisma.course.findMany({ where, orderBy: { updatedAt: "desc" },
    include: { category: { select: { name: true } }, _count: { select: { enrollments: true, modules: true } } } }) });
}));
catalogAdmin.get("/courses/:id", ah(async (req, res) => {
  const id = idParam(req); await assertCourseManage(req, id);
  res.json({ item: await prisma.course.findUnique({ where: { id },
    include: { modules: { orderBy: { sortOrder: "asc" }, include: { lessons: { orderBy: { sortOrder: "asc" } } } },
      materials: true, assignments: true, quizzes: { include: { _count: { select: { questions: true } } } } } }) });
}));
// Same payload as the public course page, but for any status (draft preview for staff / the course's instructor)
catalogAdmin.get("/courses/:id/preview", ah(async (req, res) => {
  const id = idParam(req); await assertCourseManage(req, id);
  const c = await prisma.course.findUnique({ where: { id }, select: { ...courseDetailSelect(), status: true } });
  if (!c) throw notFound();
  res.json({ course: shapeCourseDetail(c) });
}));
catalogAdmin.post("/courses", staff, ah(async (req, res) => {
  const d = body(req, courseSchema);
  let slug = slugify(d.title);
  if (await prisma.course.findUnique({ where: { slug } })) slug = `${slug}-${Date.now().toString(36)}`;
  const c = await prisma.course.create({ data: { ...d, slug, isFree: d.isFree || d.priceCents === 0, status: "DRAFT" } });
  await audit(req, "course.create", "Course", c.id);
  res.status(201).json({ item: c });
}));
catalogAdmin.patch("/courses/:id", ah(async (req, res) => {
  const id = idParam(req); await assertCourseManage(req, id);
  let d = body(req, courseSchema.partial());
  // Instructors may edit content fields, but not pricing/assignment/ownership
  if (!isStaff(req.user!.role)) { const { priceCents, isFree, instructorId, categoryId, currency, onlinePriceCents, physicalPriceCents, admissionsOpen, isProgram, ...safe } = d; d = safe; }
  const c = await prisma.course.update({ where: { id }, data: d });
  await audit(req, "course.update", "Course", id);
  res.json({ item: c });
}));
catalogAdmin.post("/courses/:id/status", staff, ah(async (req, res) => {
  const id = idParam(req);
  const { status } = body(req, z.object({ status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]) }));
  if (status === "PUBLISHED") {
    const lessons = await prisma.lesson.count({ where: { module: { courseId: id } } });
    if (!lessons) throw badRequest("Add at least one lesson before publishing");
  }
  const c = await prisma.course.update({ where: { id }, data: { status } });
  await audit(req, `course.${status.toLowerCase()}`, "Course", id);
  res.json({ item: c });
}));
catalogAdmin.delete("/courses/:id", staff, ah(async (req, res) => {
  const id = idParam(req);
  if (await prisma.enrollment.count({ where: { courseId: id } })) throw badRequest("Course has enrollments. Archive it instead of deleting.");
  await prisma.course.delete({ where: { id } });
  await audit(req, "course.delete", "Course", id);
  res.json({ ok: true });
}));

// ── Modules & lessons ──
const moduleSchema = z.object({ title: z.string().trim().min(2).max(140), sortOrder: z.number().int().default(0),
  description: z.string().max(2000).nullable().optional(), durationText: z.string().max(100).nullable().optional(), outcomes: z.array(z.string().max(200)).max(15).optional() });
catalogAdmin.post("/courses/:id/modules", ah(async (req, res) => {
  const courseId = idParam(req); await assertCourseManage(req, courseId);
  const d = body(req, moduleSchema);
  res.status(201).json({ item: await prisma.module.create({ data: { ...d, courseId } }) });
}));
catalogAdmin.patch("/modules/:id", ah(async (req, res) => {
  const id = idParam(req);
  const m = await prisma.module.findUnique({ where: { id } }); if (!m) throw notFound();
  await assertCourseManage(req, m.courseId);
  res.json({ item: await prisma.module.update({ where: { id }, data: body(req, moduleSchema.partial()) }) });
}));
catalogAdmin.delete("/modules/:id", ah(async (req, res) => {
  const id = idParam(req);
  const m = await prisma.module.findUnique({ where: { id } }); if (!m) throw notFound();
  await assertCourseManage(req, m.courseId);
  await prisma.module.delete({ where: { id } }); await audit(req, "module.delete", "Module", id);
  res.json({ ok: true });
}));

const lessonSchema = z.object({
  title: z.string().trim().min(2).max(160), type: z.enum(["VIDEO", "TEXT", "MATERIAL"]).default("VIDEO"),
  content: z.string().max(50000).optional(), durationSec: z.number().int().min(0).optional(),
  isPreview: z.boolean().default(false), sortOrder: z.number().int().default(0),
});
catalogAdmin.post("/modules/:id/lessons", ah(async (req, res) => {
  const moduleId = idParam(req);
  const m = await prisma.module.findUnique({ where: { id: moduleId } }); if (!m) throw notFound();
  await assertCourseManage(req, m.courseId);
  res.status(201).json({ item: await prisma.lesson.create({ data: { ...body(req, lessonSchema), moduleId } }) });
}));
async function lessonCourse(id: string) {
  const l = await prisma.lesson.findUnique({ where: { id }, select: { module: { select: { courseId: true } } } });
  if (!l) throw notFound(); return l.module.courseId;
}
catalogAdmin.patch("/lessons/:id", ah(async (req, res) => {
  const id = idParam(req); await assertCourseManage(req, await lessonCourse(id));
  res.json({ item: await prisma.lesson.update({ where: { id }, data: body(req, lessonSchema.partial()) }) });
}));
catalogAdmin.delete("/lessons/:id", ah(async (req, res) => {
  const id = idParam(req); await assertCourseManage(req, await lessonCourse(id));
  await prisma.lesson.delete({ where: { id } }); res.json({ ok: true });
}));
// Video upload → private storage; served only through the authorised stream endpoint
catalogAdmin.post("/lessons/:id/video", uploader("video").single("file"), ah(async (req, res) => {
  const id = idParam(req); await assertCourseManage(req, await lessonCourse(id));
  if (!req.file) throw badRequest("No file uploaded");
  const l = await prisma.lesson.update({ where: { id }, data: { videoKey: keyFor("video", req.file.filename), type: "VIDEO" } });
  await audit(req, "lesson.video_upload", "Lesson", id, { size: req.file.size });
  res.json({ item: { id: l.id, hasVideo: true } });
}));
catalogAdmin.post("/courses/:id/materials", uploader("material").single("file"), ah(async (req, res) => {
  const courseId = idParam(req); await assertCourseManage(req, courseId);
  if (!req.file) throw badRequest("No file uploaded");
  const title = stripTags(String(req.body.title ?? req.file.originalname)).slice(0, 160);
  const lessonId = req.body.lessonId ? String(req.body.lessonId) : null;
  const m = await prisma.material.create({ data: { courseId, lessonId, title, fileKey: keyFor("material", req.file.filename),
    mimeType: req.file.mimetype, sizeBytes: req.file.size } });
  res.status(201).json({ item: m });
}));
catalogAdmin.delete("/materials/:id", ah(async (req, res) => {
  const id = idParam(req);
  const m = await prisma.material.findUnique({ where: { id } }); if (!m) throw notFound();
  await assertCourseManage(req, m.courseId); await prisma.material.delete({ where: { id } }); res.json({ ok: true });
}));

// ── Assignments & quizzes ──
catalogAdmin.post("/courses/:id/assignments", ah(async (req, res) => {
  const courseId = idParam(req); await assertCourseManage(req, courseId);
  const d = body(req, z.object({ title: z.string().min(2).max(160), instructions: z.string().min(5).max(10000),
    maxPoints: z.number().int().min(1).max(1000).default(100), dueAt: z.coerce.date().optional() }));
  res.status(201).json({ item: await prisma.assignment.create({ data: { ...d, courseId } }) });
}));
catalogAdmin.get("/assignments/:id/submissions", ah(async (req, res) => {
  const id = idParam(req);
  const a = await prisma.assignment.findUnique({ where: { id } }); if (!a) throw notFound();
  await assertCourseManage(req, a.courseId);
  res.json({ items: await prisma.assignmentSubmission.findMany({ where: { assignmentId: id }, include: { user: { select: { fullName: true, email: true } } } }) });
}));
catalogAdmin.post("/submissions/:id/grade", ah(async (req, res) => {
  const id = idParam(req);
  const s = await prisma.assignmentSubmission.findUnique({ where: { id }, include: { assignment: true } }); if (!s) throw notFound();
  await assertCourseManage(req, s.assignment.courseId);
  const d = body(req, z.object({ points: z.number().int().min(0), feedback: z.string().max(3000).optional() }));
  if (d.points > s.assignment.maxPoints) throw badRequest(`Max ${s.assignment.maxPoints} points`);
  const u = await prisma.assignmentSubmission.update({ where: { id }, data: { ...d, status: "GRADED" } });
  await prisma.notification.create({ data: { userId: s.userId, title: "Assignment graded", body: `${s.assignment.title}: ${d.points}/${s.assignment.maxPoints}`, link: "/dashboard/assignments" } });
  res.json({ item: u });
}));

const quizSchema = z.object({
  title: z.string().min(2).max(160), passPercent: z.number().int().min(1).max(100).default(60), timeLimitMin: z.number().int().min(1).max(300).optional(),
  questions: z.array(z.object({
    type: z.enum(["SINGLE", "MULTIPLE", "TRUE_FALSE"]).default("SINGLE"), prompt: z.string().min(2).max(1000),
    options: z.array(z.string().min(1).max(300)).min(2).max(8), correct: z.array(z.number().int().min(0)).min(1),
    points: z.number().int().min(1).max(100).default(1),
  }).refine((q) => q.correct.every((i) => i < q.options.length), "Correct answer index out of range")).min(1).max(100),
});
catalogAdmin.post("/courses/:id/quizzes", ah(async (req, res) => {
  const courseId = idParam(req); await assertCourseManage(req, courseId);
  const { questions, ...q } = body(req, quizSchema);
  const quiz = await prisma.quiz.create({ data: { ...q, courseId,
    questions: { create: questions.map((x, i) => ({ ...x, sortOrder: i })) } }, include: { _count: { select: { questions: true } } } });
  await audit(req, "quiz.create", "Quiz", quiz.id);
  res.status(201).json({ item: quiz });
}));
catalogAdmin.delete("/quizzes/:id", ah(async (req, res) => {
  const id = idParam(req);
  const q = await prisma.quiz.findUnique({ where: { id } }); if (!q) throw notFound();
  await assertCourseManage(req, q.courseId); await prisma.quiz.delete({ where: { id } }); res.json({ ok: true });
}));
