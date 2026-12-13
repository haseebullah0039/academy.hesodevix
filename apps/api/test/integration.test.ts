/**
 * Full-flow tests. They need a REAL MySQL database that has had `prisma migrate deploy` applied.
 * Set TEST_DATABASE_URL to run them; otherwise they are reported as skipped (never faked).
 * WARNING: they create rows — point at a disposable database only.
 */
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const enabled = !!process.env.TEST_DATABASE_URL;
const d = enabled ? describe : describe.skip;

d("auth + authorization against MySQL", () => {
  let app: any, prisma: any;
  const stamp = Date.now();
  const regFields = (n: number) => ({ fatherName: "Test Father", cnic: `4${String(stamp).slice(-8)}${n}${n}${n}${n}`.slice(0, 13), phone: "03001234567", gender: "MALE", dateOfBirth: "2000-01-01" });
  const student = { fullName: "Test Student", email: `student-${stamp}@example.test`, password: "StrongPass123", confirmPassword: "StrongPass123", ...regFields(1) };
  const other = { fullName: "Other Student", email: `other-${stamp}@example.test`, password: "StrongPass123", confirmPassword: "StrongPass123", ...regFields(2) };
  const agent = () => request.agent(app);

  beforeAll(async () => {
    app = (await import("../src/app")).createApp();
    prisma = (await import("../src/db")).prisma;
  });
  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: { in: [student.email, other.email] } } });
    await prisma.$disconnect();
  });

  it("registers (generic response) and logs in", async () => {
    expect((await request(app).post("/api/auth/register").send(student)).status).toBe(201);
    await request(app).post("/api/auth/register").send(other);
    await prisma.studentProfile.updateMany({ where: { user: { email: { in: [student.email, other.email] } } }, data: { approvalStatus: "APPROVED" } });
    const a = agent();
    const bad = await a.post("/api/auth/login").send({ email: student.email, password: "WrongPass123" });
    expect(bad.status).toBe(401);
    const ok = await a.post("/api/auth/login").send({ email: student.email, password: student.password });
    expect(ok.status).toBe(200);
    expect(ok.body.user.role).toBe("STUDENT");
    expect(JSON.stringify(ok.body)).not.toContain("passwordHash");
    expect((await a.get("/api/auth/me")).body.user.student.studentCode).toMatch(/^HDA-\d{4}-\d{6}$/);
  });

  it("student cannot reach admin/manage APIs (403) or self-assign a role", async () => {
    const a = agent(); await a.post("/api/auth/login").send({ email: student.email, password: student.password });
    expect((await a.get("/api/admin/users")).status).toBe(403);
    expect((await a.post("/api/manage/courses").send({})).status).toBe(403);
    await request(app).post("/api/auth/register").send({ ...other, ...regFields(3), email: `x-${stamp}@example.test`, role: "SUPER_ADMIN" });
    const u = await prisma.user.findUnique({ where: { email: `x-${stamp}@example.test` } });
    expect(u.role).toBe("STUDENT");
    await prisma.user.delete({ where: { id: u.id } });
  });

  it("non-enrolled student cannot read protected course content", async () => {
    const cat = await prisma.category.create({ data: { name: `T${stamp}`, slug: `t-${stamp}` } });
    const course = await prisma.course.create({ data: { slug: `c-${stamp}`, title: "Protected", description: "d".repeat(20), categoryId: cat.id, status: "PUBLISHED", priceCents: 1000, outcomes: [], requirements: [] } });
    const a = agent(); await a.post("/api/auth/login").send({ email: student.email, password: student.password });
    expect((await a.get(`/api/me/courses/${course.id}/content`)).status).toBe(403);
    const pub = await request(app).get(`/api/public/courses/c-${stamp}`);
    expect(pub.status).toBe(200);
    expect(JSON.stringify(pub.body)).not.toContain("videoKey");
    await prisma.course.delete({ where: { id: course.id } }); await prisma.category.delete({ where: { id: cat.id } });
  });
});

d("certificate verification + gallery against MySQL", () => {
  let app: any, prisma: any;
  const stamp = Date.now();
  const ids: Record<string, string> = {};
  beforeAll(async () => {
    app = (await import("../src/app")).createApp();
    prisma = (await import("../src/db")).prisma;
    const cat = await prisma.category.create({ data: { name: `T-${stamp}`, slug: `t-${stamp}` } });
    const course = await prisma.course.create({ data: { slug: `c-${stamp}`, title: "Test Course", description: "x", categoryId: cat.id, outcomes: [], requirements: [] } });
    const user = await prisma.user.create({ data: { email: `v-${stamp}@example.test`, passwordHash: "x", fullName: "Verify Test", status: "ACTIVE" } });
    const mk = (code: string, extra: object) => prisma.certificate.create({ data: { code, userId: user.id, courseId: course.id, fatherName: "Father Test", cnic: "17301-1234567-9", ...extra } });
    ids.valid = (await mk(`HDA-T${stamp}-A`, { publicConsent: true })).code;
    ids.private = (await mk(`HDA-T${stamp}-B`, { publicConsent: false })).code;
    ids.revoked = (await mk(`HDA-T${stamp}-C`, { revokedAt: new Date(), publicConsent: true })).code;
    ids.user = user.id; ids.course = course.id; ids.cat = cat.id;
    const gc = await prisma.galleryCategory.create({ data: { slug: `g-${stamp}`, name: "G" } });
    ids.gc = gc.id;
    await prisma.galleryItem.create({ data: { categoryId: gc.id, title: "Published", type: "VIDEO", videoUrl: "https://youtu.be/dQw4w9WgXcQ", isPublished: true } });
    await prisma.galleryItem.create({ data: { categoryId: gc.id, title: "Draft item", type: "VIDEO", videoUrl: "https://youtu.be/dQw4w9WgXcQ", isPublished: false } });
  });
  afterAll(async () => {
    await prisma.certificate.deleteMany({ where: { userId: ids.user } }); await prisma.user.delete({ where: { id: ids.user } });
    await prisma.course.delete({ where: { id: ids.course } }); await prisma.category.delete({ where: { id: ids.cat } });
    await prisma.galleryItem.deleteMany({ where: { categoryId: ids.gc } }); await prisma.galleryCategory.delete({ where: { id: ids.gc } });
    await prisma.$disconnect();
  });

  it("valid certificate verifies, with consented extras and a MASKED CNIC only", async () => {
    const r = await request(app).get(`/api/public/certificates/${ids.valid}`);
    expect(r.status).toBe(200); expect(r.body.status).toBe("VALID");
    expect(r.body.certificate.maskedCnic).toBe("*****-*******-9");
    expect(JSON.stringify(r.body)).not.toContain("1234567");
  });
  it("without consent no father name / CNIC / photo is exposed", async () => {
    const r = await request(app).get(`/api/public/certificates/${ids.private}`);
    expect(r.body.status).toBe("VALID"); expect(r.body.certificate.fatherName).toBeUndefined(); expect(r.body.certificate.maskedCnic).toBeUndefined();
  });
  it("revoked certificate is never valid and leaks nothing personal", async () => {
    const r = await request(app).get(`/api/public/certificates/${ids.revoked}`);
    expect(r.body.status).toBe("REVOKED"); expect(JSON.stringify(r.body)).not.toContain("Verify Test");
  });
  it("unknown id → 404 NOT_FOUND", async () => {
    const r = await request(app).get("/api/public/certificates/HDA-0000-0000-0000-0000");
    expect(r.status).toBe(404); expect(r.body.status).toBe("NOT_FOUND");
  });
  it("only published gallery items are public", async () => {
    const r = await request(app).get("/api/public/gallery");
    const titles = r.body.items.map((i: any) => i.title);
    expect(titles).toContain("Published"); expect(titles).not.toContain("Draft item");
  });
});

d("course catalogue, fee separation and public applications", () => {
  let app: any, prisma: any;
  const stamp = Date.now() + 7;
  const adminCreds = { email: `adm-${stamp}@example.test`, password: "AdminPass12345" };
  const studentCreds = { fullName: "Catalogue Student", email: `cs-${stamp}@example.test`, password: "StrongPass123", confirmPassword: "StrongPass123", fatherName: "Cat Father", cnic: `5${String(stamp).slice(-8)}0000`.slice(0, 13), phone: "03111234567", gender: "FEMALE", dateOfBirth: "1999-05-05" };
  const ids: Record<string, any> = {};
  let admin: any;

  beforeAll(async () => {
    app = (await import("../src/app")).createApp();
    prisma = (await import("../src/db")).prisma;
    const { hashPassword } = await import("../src/lib/security");
    await prisma.user.create({ data: { email: adminCreds.email, fullName: "Cat Admin", role: "ADMIN", status: "ACTIVE", passwordHash: await hashPassword(adminCreds.password) } });
    admin = request.agent(app);
    expect((await admin.post("/api/auth/login").send(adminCreds)).status).toBe(200);
    await request(app).post("/api/auth/register").send(studentCreds);
    await prisma.studentProfile.updateMany({ where: { user: { email: studentCreds.email } }, data: { approvalStatus: "APPROVED" } });
    const cat = await admin.post("/api/manage/categories").send({ name: `Cat ${stamp}` }); ids.cat = cat.body.item;
    const mk = async (title: string, extra: object) => (await admin.post("/api/manage/courses").send({ title, description: "A full practical course description.", categoryId: ids.cat.id, ...extra })).body.item;
    ids.hybrid = await mk(`Hybrid ${stamp}`, { mode: "HYBRID", onlinePriceCents: 1500000, physicalPriceCents: 2500000, durationWeeks: 12, totalDays: 60, classesPerWeek: 3, classMinutes: 90,
      tools: ["VS Code"], faqs: [{ question: "Is a laptop needed?", answer: "Yes, for practice." }] });
    ids.online = await mk(`OnlineOnly ${stamp}`, { mode: "ONLINE", onlinePriceCents: 900000 });
    ids.draft = await mk(`Draft ${stamp}`, { mode: "HYBRID" });
    const m = await admin.post(`/api/manage/courses/${ids.hybrid.id}/modules`).send({ title: "Introduction", description: "Start here", durationText: "1 week", outcomes: ["Understand the basics"] });
    await admin.post(`/api/manage/modules/${m.body.item.id}/lessons`).send({ title: "Topic 1", type: "TEXT", content: "SECRET-LESSON-BODY" });
    for (const c of [ids.hybrid, ids.online]) {
      const m2 = c === ids.hybrid ? null : await admin.post(`/api/manage/courses/${c.id}/modules`).send({ title: "M1" });
      if (m2) await admin.post(`/api/manage/modules/${m2.body.item.id}/lessons`).send({ title: "L1", type: "TEXT" });
      expect((await admin.post(`/api/manage/courses/${c.id}/status`).send({ status: "PUBLISHED" })).status).toBe(200);
    }
    const start = new Date(Date.now() + 7 * 864e5);
    ids.bOnline = await prisma.batch.create({ data: { courseId: ids.hybrid.id, name: "Online Batch", mode: "ONLINE", capacity: 10, startDate: start, schedules: { create: [{ weekday: 1, startTime: "18:00", endTime: "19:30" }] } } });
    ids.bPhysical = await prisma.batch.create({ data: { courseId: ids.hybrid.id, name: "Physical Batch", mode: "PHYSICAL", capacity: 10, startDate: start, schedules: { create: [{ weekday: 2, startTime: "10:00", endTime: "11:30" }] } } });
    ids.bFull = await prisma.batch.create({ data: { courseId: ids.hybrid.id, name: "Full Batch", mode: "ONLINE", capacity: 0, startDate: start } });
  });
  afterAll(async () => {
    await prisma.admissionApplication.deleteMany({ where: { email: { contains: String(stamp) } } });
    await prisma.batch.deleteMany({ where: { courseId: { in: [ids.hybrid.id, ids.online.id, ids.draft.id] } } });
    await prisma.module.deleteMany({ where: { courseId: { in: [ids.hybrid.id, ids.online.id] } } });
    await prisma.course.deleteMany({ where: { id: { in: [ids.hybrid.id, ids.online.id, ids.draft.id] } } });
    await prisma.category.delete({ where: { id: ids.cat.id } });
    await prisma.user.deleteMany({ where: { email: { in: [adminCreds.email, studentCreds.email] } } });
    await prisma.$disconnect();
  });

  it("catalogue lists published courses only, filterable by category and mode, with separate fees", async () => {
    const r = await request(app).get(`/api/public/courses?category=${ids.cat.slug}`);
    const titles = r.body.items.map((c: any) => c.title);
    expect(titles).toContain(`Hybrid ${stamp}`); expect(titles).not.toContain(`Draft ${stamp}`);
    const h = r.body.items.find((c: any) => c.slug === ids.hybrid.slug);
    expect(h.onlinePriceCents).toBe(1500000); expect(h.physicalPriceCents).toBe(2500000); expect(h.openBatches).toBeGreaterThan(0);
    const phys = await request(app).get(`/api/public/courses?category=${ids.cat.slug}&mode=PHYSICAL`);
    expect(phys.body.items.map((c: any) => c.slug)).not.toContain(ids.online.slug);
    const o = r.body.items.find((c: any) => c.slug === ids.online.slug); expect(o.physicalPriceCents).toBeNull();
  });
  it("course detail by slug: curriculum outline, FAQs, batches with seats, and no lesson content leak", async () => {
    const r = await request(app).get(`/api/public/courses/${ids.hybrid.slug}`);
    expect(r.status).toBe(200);
    const c = r.body.course;
    expect(c.totalDays).toBe(60); expect(c.classesPerWeek).toBe(3); expect(c.classMinutes).toBe(90); expect(c.faqs[0].question).toMatch(/laptop/);
    expect(c.modules[0]).toMatchObject({ title: "Introduction", description: "Start here", durationText: "1 week", outcomes: ["Understand the basics"] });
    expect(c.modules[0].lessons[0].title).toBe("Topic 1");
    expect(JSON.stringify(r.body)).not.toContain("SECRET-LESSON-BODY"); expect(JSON.stringify(r.body)).not.toContain("videoKey");
    const online = c.batches.find((b: any) => b.name === "Online Batch"); expect(online.seatsLeft).toBe(10); expect(online.schedules[0].startTime).toBe("18:00");
    expect((await request(app).get(`/api/public/courses/${ids.draft.slug}`)).status).toBe(404);
  });
  it("applying needs no login; mode, batch and course are validated on the server", async () => {
    const body = (extra: object) => ({ fullName: "Applicant One", email: `app-${stamp}@example.test`, phone: "03001234567", ...extra });
    const ok = await request(app).post("/api/public/applications").send(body({ courseId: ids.hybrid.id, mode: "ONLINE", batchId: ids.bOnline.id }));
    expect(ok.status).toBe(201);
    expect((await request(app).post("/api/public/applications").send(body({ courseId: ids.hybrid.id, mode: "PHYSICAL", batchId: ids.bOnline.id }))).status).toBe(400); // batch is for another mode
    expect((await request(app).post("/api/public/applications").send(body({ courseId: ids.online.id, mode: "PHYSICAL" }))).status).toBe(400); // course not offered physically
    expect((await request(app).post("/api/public/applications").send(body({ courseId: ids.hybrid.id, mode: "ONLINE", batchId: ids.bFull.id }))).status).toBe(400); // full
    expect((await request(app).post("/api/public/applications").send(body({ courseId: ids.draft.id, mode: "ONLINE" }))).status).toBe(404); // unpublished
    expect((await request(app).post("/api/public/applications").send(body({ batchId: ids.bOnline.id }))).status).toBe(400); // batch without course
    expect((await request(app).post("/api/public/applications").send({ fullName: "x", email: "bad", phone: "1" })).status).toBe(400);
    await prisma.course.update({ where: { id: ids.online.id }, data: { admissionsOpen: false } });
    expect((await request(app).post("/api/public/applications").send(body({ courseId: ids.online.id, mode: "ONLINE" }))).status).toBe(400); // closed
  });
  it("applications and draft previews are staff-only", async () => {
    expect((await request(app).get("/api/admin/applications")).status).toBe(401);
    const s = request.agent(app); await s.post("/api/auth/login").send(studentCreds);
    expect((await s.get("/api/admin/applications")).status).toBe(403);
    expect((await s.get(`/api/manage/courses/${ids.draft.id}/preview`)).status).toBe(403);
    expect((await request(app).get(`/api/manage/courses/${ids.draft.id}/preview`)).status).toBe(401);
    const list = await admin.get("/api/admin/applications");
    expect(list.status).toBe(200);
    const mine = list.body.items.find((a: any) => a.email === `app-${stamp}@example.test`);
    expect(mine).toMatchObject({ mode: "ONLINE", status: "NEW" }); expect(mine.course.title).toBe(`Hybrid ${stamp}`); expect(mine.batch.name).toBe("Online Batch");
    expect((await admin.post(`/api/admin/applications/${mine.id}/status`).send({ status: "CONTACTED" })).body.item.status).toBe("CONTACTED");
    const pv = await admin.get(`/api/manage/courses/${ids.draft.id}/preview`); expect(pv.status).toBe(200); expect(pv.body.course.status).toBe("DRAFT");
  });
});
