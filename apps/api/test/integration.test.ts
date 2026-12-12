/**
 * Full-flow tests. They need a REAL PostgreSQL database that has had `prisma migrate deploy` applied.
 * Set TEST_DATABASE_URL to run them; otherwise they are reported as skipped (never faked).
 * WARNING: they create rows — point at a disposable database only.
 */
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const enabled = !!process.env.TEST_DATABASE_URL;
const d = enabled ? describe : describe.skip;

d("auth + authorization against PostgreSQL", () => {
  let app: any, prisma: any;
  const stamp = Date.now();
  const student = { fullName: "Test Student", email: `student-${stamp}@example.test`, password: "StrongPass123" };
  const other = { fullName: "Other Student", email: `other-${stamp}@example.test`, password: "StrongPass123" };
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
    await request(app).post("/api/auth/register").send({ ...other, email: `x-${stamp}@example.test`, role: "SUPER_ADMIN" });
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

d("certificate verification + gallery against PostgreSQL", () => {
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
