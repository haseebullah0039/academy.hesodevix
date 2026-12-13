/** Student registration → admin verification → LMS access. Needs TEST_DATABASE_URL (see integration.test.ts). */
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const enabled = !!process.env.TEST_DATABASE_URL;
const d = enabled ? describe : describe.skip;

d("student registration & verification", () => {
  let app: any, prisma: any, adminId = "";
  const stamp = Date.now();
  const mk = (n: string, extra: object = {}) => ({ fullName: `Reg ${n}`, fatherName: "Reg Father", cnic: `3${String(stamp).slice(-7)}${n}${n}${n}${n}${n}`.slice(0, 13), phone: "0300-1234567", email: `reg${n}-${stamp}@example.test`,
    gender: "MALE", dateOfBirth: "2001-02-03", password: "StrongPass123", confirmPassword: "StrongPass123", ...extra });
  const A = mk("1"), B = mk("2"), adminCreds = { email: `ra-${stamp}@example.test`, password: "AdminPass12345" };
  const login = async (c: { email: string; password: string }) => { const a = request.agent(app); const r = await a.post("/api/auth/login").send(c); return { a, r }; };

  beforeAll(async () => {
    app = (await import("../src/app")).createApp(); prisma = (await import("../src/db")).prisma;
    const { hashPassword } = await import("../src/lib/security");
    adminId = (await prisma.user.create({ data: { email: adminCreds.email, fullName: "Reg Admin", role: "ADMIN", status: "ACTIVE", passwordHash: await hashPassword(adminCreds.password) } })).id;
  });
  afterAll(async () => {
    await prisma.auditLog.deleteMany({ where: { actorId: adminId } });
    await prisma.user.deleteMany({ where: { email: { in: [A.email, B.email, adminCreds.email, `dup-${stamp}@example.test`] } } });
    await prisma.$disconnect();
  });

  it("rejects invalid data with field errors", async () => {
    const r = (b: object) => request(app).post("/api/auth/register").send({ ...mk("9"), ...b });
    expect((await r({ cnic: "12345" })).status).toBe(400);
    expect((await r({ phone: "12345" })).status).toBe(400);
    expect((await r({ email: "nope" })).status).toBe(400);
    expect((await r({ confirmPassword: "Different123" })).status).toBe(400);
    expect((await r({ gender: "" })).status).toBe(400);
    expect((await r({ fatherName: "" })).status).toBe(400);
  });

  it("creates a PENDING student, stores a hashed password, and blocks duplicates", async () => {
    expect((await request(app).post("/api/auth/register").send(A)).status).toBe(201);
    const u = await prisma.user.findUnique({ where: { email: A.email }, include: { student: true } });
    expect(u.student.approvalStatus).toBe("PENDING"); expect(u.passwordHash).not.toContain("StrongPass"); expect(u.student.cnic).toMatch(/^\d{13}$/);
    expect((await request(app).post("/api/auth/register").send(A)).status).toBe(409); // duplicate email
    expect((await request(app).post("/api/auth/register").send({ ...A, email: `dup-${stamp}@example.test` })).status).toBe(409); // duplicate CNIC
  });

  it("pending student can log in and see status, but every LMS/API route is blocked server-side", async () => {
    const { a, r } = await login(A); expect(r.status).toBe(200);
    expect((await a.get("/api/auth/me")).body.user.student.approvalStatus).toBe("PENDING");
    for (const p of ["/api/me/my-courses", "/api/me/profile", "/api/me/notifications", "/api/me/certificates", "/api/messages/conversations"]) {
      const x = await a.get(p); expect(x.status, p).toBe(403);
    }
    expect((await a.get("/api/admin/student-verification")).status).toBe(403);
    expect((await request(app).get("/api/me/my-courses")).status).toBe(401);
  });

  it("admin sees it in Pending, views details, approves with audit trail; student then gets access", async () => {
    const { a: admin } = await login(adminCreds);
    const list = await admin.get("/api/admin/student-verification?status=PENDING");
    const row = list.body.items.find((i: any) => i.email === A.email);
    expect(row.cnic).toMatch(/^\d{5}-\d{7}-\d$/);
    expect((await admin.get(`/api/admin/student-verification/${row.id}`)).body.item.fatherName).toBe("Reg Father");
    expect((await admin.post(`/api/admin/student-verification/${row.id}/approve`).send({})).status).toBe(200);
    expect((await admin.post(`/api/admin/student-verification/${row.id}/approve`).send({})).status).toBe(409); // already reviewed
    const sp = await prisma.studentProfile.findUnique({ where: { userId: row.id } });
    expect(sp.approvalStatus).toBe("APPROVED"); expect(sp.reviewedById).toBe(adminId); expect(sp.reviewedAt).toBeTruthy();
    expect(await prisma.auditLog.count({ where: { actorId: adminId, action: "student.approve", entityId: row.id } })).toBe(1);
    const { a } = await login(A);
    expect((await a.get("/api/me/my-courses")).status).toBe(200);
    // identity is read-only for students; extra profile fields can be saved
    const before = (await a.get("/api/me/profile")).body.profile;
    expect(before.cnic).toMatch(/^\*{5}-\*{7}-\d$/); // masked
    await a.patch("/api/me/profile").send({ city: "Chakdara", province: "KP", fullName: "Hacker", cnic: "1111111111111", gender: "FEMALE" });
    const after = (await a.get("/api/me/profile")).body.profile;
    expect(after.city).toBe("Chakdara"); expect(after.fullName).toBe(A.fullName); expect(after.gender).toBe("MALE");
    expect((await prisma.studentProfile.findUnique({ where: { userId: row.id } })).cnic).toBe(A.cnic.replace(/\D/g, ""));
  });

  it("rejected student is blocked and sees the reason; admin can correct identity", async () => {
    await request(app).post("/api/auth/register").send(B);
    const { a: admin } = await login(adminCreds);
    const row = (await admin.get("/api/admin/student-verification?status=PENDING")).body.items.find((i: any) => i.email === B.email);
    expect((await admin.post(`/api/admin/student-verification/${row.id}/reject`).send({ reason: "CNIC unreadable" })).status).toBe(200);
    const { a } = await login(B);
    const me = (await a.get("/api/auth/me")).body.user.student;
    expect(me.approvalStatus).toBe("REJECTED"); expect(me.rejectionReason).toBe("CNIC unreadable");
    expect((await a.get("/api/me/my-courses")).status).toBe(403);
    expect((await admin.patch(`/api/admin/student-verification/${row.id}/identity`).send({ fatherName: "Corrected Father" })).status).toBe(200);
    expect((await admin.get(`/api/admin/student-verification/${row.id}`)).body.item.fatherName).toBe("Corrected Father");
  });
});
