import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db";
import { ah } from "../lib/async";
import { audit } from "../lib/audit";
import { badRequest, conflict, notFound } from "../lib/errors";
import { formatCnic, normalizeCnic, stripTags } from "../lib/security";
import { authenticate, staff } from "../middleware/auth";
import { body, idParam, query } from "../middleware/validate";

/** Student account verification. Staff (Admin / Super Admin) only — full identity data never leaves these routes. */
export const studentVerification = Router();
studentVerification.use(authenticate, staff);

const view = (u: any) => ({
  id: u.id, studentCode: u.student.studentCode, fullName: u.fullName, fatherName: u.student.fatherName, cnic: formatCnic(u.student.cnic),
  email: u.email, phone: u.phone, gender: u.student.gender, dateOfBirth: u.student.dateOfBirth, registeredAt: u.createdAt,
  status: u.student.approvalStatus, reviewedAt: u.student.reviewedAt, reviewedById: u.student.reviewedById, rejectionReason: u.student.rejectionReason,
});
const include = { student: true } as const;

studentVerification.get("/counts", ah(async (_req, res) => {
  const rows = await prisma.studentProfile.groupBy({ by: ["approvalStatus"], _count: true });
  const c = { PENDING: 0, APPROVED: 0, REJECTED: 0 } as Record<string, number>;
  for (const r of rows) c[r.approvalStatus] = r._count;
  res.json(c);
}));

studentVerification.get("/", ah(async (req, res) => {
  const q = query(req, z.object({ status: z.enum(["PENDING", "APPROVED", "REJECTED"]).default("PENDING"), q: z.string().trim().max(100).optional() }));
  const rows = await prisma.user.findMany({
    where: { role: "STUDENT", student: { approvalStatus: q.status },
      ...(q.q ? { OR: [{ fullName: { contains: q.q } }, { email: { contains: q.q } }, { student: { cnic: { contains: q.q.replace(/\D/g, "") || "x" } } }] } : {}) },
    orderBy: { createdAt: "desc" }, take: 300, include,
  });
  res.json({ items: rows.filter((u) => u.student).map(view) });
}));

studentVerification.get("/:id", ah(async (req, res) => {
  const u = await prisma.user.findFirst({ where: { id: idParam(req), role: "STUDENT" }, include });
  if (!u?.student) throw notFound("Student not found");
  await audit(req, "student.view_identity", "User", u.id); // full CNIC access is logged
  const reviewer = u.student.reviewedById ? await prisma.user.findUnique({ where: { id: u.student.reviewedById }, select: { fullName: true } }) : null;
  res.json({ item: { ...view(u), reviewedBy: reviewer?.fullName ?? null, address: u.student.address, city: u.student.city, province: u.student.province } });
}));

async function review(req: any, res: any, approve: boolean) {
  const reason = approve ? undefined : body(req, z.object({ reason: z.string().trim().max(500).optional() })).reason;
  const id = idParam(req);
  const u = await prisma.user.findFirst({ where: { id, role: "STUDENT" }, include });
  if (!u?.student) throw notFound("Student not found");
  if (u.student.approvalStatus !== "PENDING") throw conflict(`This registration is already ${u.student.approvalStatus.toLowerCase()}.`);
  await prisma.studentProfile.update({ where: { userId: id }, data: { approvalStatus: approve ? "APPROVED" : "REJECTED", reviewedAt: new Date(), reviewedById: req.user.id, rejectionReason: approve ? null : stripTags(reason ?? "") || null } });
  await audit(req, approve ? "student.approve" : "student.reject", "User", id, approve ? undefined : { reason });
  res.json({ ok: true });
}
studentVerification.post("/:id/approve", ah((req, res) => review(req, res, true)));
studentVerification.post("/:id/reject", ah((req, res) => review(req, res, false)));

/** Admin-controlled identity correction (students cannot change these themselves). Every change is audited with before/after values. */
studentVerification.patch("/:id/identity", ah(async (req, res) => {
  const d = body(req, z.object({
    fullName: z.string().trim().min(3).max(100).optional(), fatherName: z.string().trim().min(3).max(100).optional(),
    cnic: z.string().trim().optional(), gender: z.enum(["MALE", "FEMALE", "OTHER"]).optional(), dateOfBirth: z.coerce.date().optional(),
  }));
  const id = idParam(req);
  const u = await prisma.user.findFirst({ where: { id, role: "STUDENT" }, include });
  if (!u?.student) throw notFound("Student not found");
  let cnic: string | undefined;
  if (d.cnic) { cnic = normalizeCnic(d.cnic) ?? undefined; if (!cnic) throw badRequest("Enter a valid CNIC (XXXXX-XXXXXXX-X)");
    if (cnic !== u.student.cnic && (await prisma.studentProfile.findUnique({ where: { cnic } }))) throw conflict("Another student already uses this CNIC"); }
  await prisma.user.update({ where: { id }, data: { ...(d.fullName ? { fullName: stripTags(d.fullName) } : {}),
    student: { update: { ...(d.fatherName ? { fatherName: stripTags(d.fatherName) } : {}), ...(cnic ? { cnic } : {}), ...(d.gender ? { gender: d.gender } : {}), ...(d.dateOfBirth ? { dateOfBirth: d.dateOfBirth } : {}) } } } });
  await audit(req, "student.identity_correction", "User", id, { changed: Object.keys(d), before: { fullName: u.fullName, fatherName: u.student.fatherName, gender: u.student.gender } });
  res.json({ ok: true });
}));
