import { Router } from "express";
import crypto from "node:crypto";
import { AccessToken, RoomServiceClient, TrackSource } from "livekit-server-sdk";
import { z } from "zod";
import { prisma } from "../db";
import { config, livekitConfigured } from "../config";
import { ah } from "../lib/async";
import { audit } from "../lib/audit";
import { assertCourseManage, canAccessCourse } from "../lib/access";
import { badRequest, forbidden, HttpError, notFound } from "../lib/errors";
import { notify } from "../lib/notify";
import { authenticate, isStaff, staffOrInstructor } from "../middleware/auth";
import { body, idParam } from "../middleware/validate";
import type { Request } from "express";

export const liveRouter = Router();
liveRouter.use(authenticate);

const requireLivekit = () => {
  if (!livekitConfigured) throw new HttpError(503, "Live classroom is not configured on this server (missing LiveKit credentials)");
};
const roomClient = () => new RoomServiceClient(config.LIVEKIT_URL!.replace(/^wss?:/, "https:"), config.LIVEKIT_API_KEY!, config.LIVEKIT_API_SECRET!);

async function sessionFor(req: Request) {
  const s = await prisma.liveSession.findUnique({ where: { id: idParam(req) }, include: { course: { select: { title: true } } } });
  if (!s) throw notFound("Session not found");
  return s;
}
const manage = async (req: Request, courseId: string) => assertCourseManage(req, courseId);

liveRouter.get("/", ah(async (req, res) => {
  const role = req.user!.role;
  const where = isStaff(role) ? {}
    : role === "INSTRUCTOR" ? { course: { instructor: { userId: req.user!.id } } }
    : { course: { enrollments: { some: { userId: req.user!.id, status: { in: ["ACTIVE", "COMPLETED"] as ("ACTIVE" | "COMPLETED")[] } } } } };
  res.json({ items: await prisma.liveSession.findMany({ where, orderBy: { scheduledAt: "desc" }, take: 100,
    select: { id: true, title: true, scheduledAt: true, durationMin: true, status: true, isPhysical: true, waitingRoom: true, startedAt: true, endedAt: true, course: { select: { id: true, title: true } } } }) });
}));

liveRouter.post("/", staffOrInstructor, ah(async (req, res) => {
  const d = body(req, z.object({ courseId: z.string(), batchId: z.string().optional(), title: z.string().min(2).max(160),
    scheduledAt: z.coerce.date(), durationMin: z.number().int().min(5).max(480).default(60), isPhysical: z.boolean().default(false), waitingRoom: z.boolean().default(true) }));
  await manage(req, d.courseId);
  if (d.scheduledAt.getTime() < Date.now() - 5 * 60_000) throw badRequest("Schedule the class in the future");
  if (d.isPhysical && d.batchId) {
    const holiday = await prisma.holiday.findFirst({ where: { date: { gte: new Date(d.scheduledAt.toDateString()), lt: new Date(d.scheduledAt.getTime() + 864e5) } } });
    if (holiday) throw badRequest(`That date is a holiday: ${holiday.title}`);
  }
  const course = await prisma.course.findUnique({ where: { id: d.courseId }, select: { instructorId: true } });
  const s = await prisma.liveSession.create({ data: { ...d, instructorId: course?.instructorId, roomName: `hda-${crypto.randomBytes(8).toString("hex")}` } });
  const students = await prisma.enrollment.findMany({ where: { courseId: d.courseId, status: "ACTIVE" }, select: { userId: true } });
  await prisma.notification.createMany({ data: students.map((e) => ({ userId: e.userId, title: "New class scheduled", body: `${s.title} — ${s.scheduledAt.toUTCString()}`, link: "/dashboard/live" })) });
  await audit(req, "live.schedule", "LiveSession", s.id); res.status(201).json({ item: s });
}));

liveRouter.post("/:id/cancel", staffOrInstructor, ah(async (req, res) => {
  const s = await sessionFor(req); await manage(req, s.courseId);
  if (s.status !== "SCHEDULED") throw badRequest("Only scheduled sessions can be cancelled");
  await prisma.liveSession.update({ where: { id: s.id }, data: { status: "CANCELLED" } }); res.json({ ok: true });
}));

liveRouter.post("/:id/start", staffOrInstructor, ah(async (req, res) => {
  const s = await sessionFor(req); await manage(req, s.courseId);
  if (s.isPhysical) throw badRequest("Physical classes have no online room");
  if (!["SCHEDULED", "LIVE"].includes(s.status)) throw badRequest("Session cannot be started");
  requireLivekit();
  await roomClient().createRoom({ name: s.roomName, emptyTimeout: 600, maxParticipants: 200 });
  await prisma.liveSession.update({ where: { id: s.id }, data: { status: "LIVE", startedAt: s.startedAt ?? new Date() } });
  await audit(req, "live.start", "LiveSession", s.id); res.json({ ok: true });
}));

liveRouter.post("/:id/end", staffOrInstructor, ah(async (req, res) => {
  const s = await sessionFor(req); await manage(req, s.courseId);
  if (s.status !== "LIVE") throw badRequest("Session is not live");
  if (livekitConfigured) await roomClient().deleteRoom(s.roomName).catch(() => {});
  const enrolled = await prisma.enrollment.findMany({ where: { courseId: s.courseId, status: { in: ["ACTIVE", "COMPLETED"] } }, select: { userId: true } });
  await prisma.$transaction([
    prisma.liveSession.update({ where: { id: s.id }, data: { status: "ENDED", endedAt: new Date() } }),
    prisma.attendance.createMany({ data: enrolled.map((e) => ({ sessionId: s.id, userId: e.userId, status: "ABSENT" as const })), skipDuplicates: true }),
    // anyone still waiting (never admitted) is absent; admitted participants keep PRESENT
    prisma.attendance.updateMany({ where: { sessionId: s.id, joinedAt: null }, data: { status: "ABSENT" } }),
  ]);
  await audit(req, "live.end", "LiveSession", s.id); res.json({ ok: true });
}));

/** Student asks to enter. With a waiting room the instructor must admit them before a token is issued. */
liveRouter.post("/:id/join-request", ah(async (req, res) => {
  const s = await sessionFor(req);
  if (s.status !== "LIVE") throw new HttpError(409, "The class has not started yet");
  if (!(await canAccessCourse(req, s.courseId))) throw forbidden("You are not enrolled in this course");
  const isHost = req.user!.role !== "STUDENT";
  if (isHost) return void res.json({ admitted: true });
  const open = !s.waitingRoom;
  const a = await prisma.attendance.upsert({ where: { sessionId_userId: { sessionId: s.id, userId: req.user!.id } },
    create: { sessionId: s.id, userId: req.user!.id, status: open ? "PRESENT" : "ABSENT", joinedAt: open ? new Date() : null }, update: {} });
  res.json({ admitted: open || !!a.joinedAt });
}));
liveRouter.get("/:id/waiting", staffOrInstructor, ah(async (req, res) => {
  const s = await sessionFor(req); await manage(req, s.courseId);
  res.json({ items: await prisma.attendance.findMany({ where: { sessionId: s.id, joinedAt: null }, include: { user: { select: { id: true, fullName: true } } } }) });
}));
liveRouter.post("/:id/admit", staffOrInstructor, ah(async (req, res) => {
  const s = await sessionFor(req); await manage(req, s.courseId);
  const { userId } = body(req, z.object({ userId: z.string() }));
  await prisma.attendance.update({ where: { sessionId_userId: { sessionId: s.id, userId } }, data: { status: "PRESENT", joinedAt: new Date() } });
  res.json({ ok: true });
}));

/** Issues a short-lived LiveKit JWT. Authorisation (enrolment, waiting-room admission, session state) is enforced here, server-side. */
liveRouter.post("/:id/token", ah(async (req, res) => {
  requireLivekit();
  const s = await sessionFor(req);
  if (s.status !== "LIVE") throw new HttpError(409, "The class is not live");
  if (!(await canAccessCourse(req, s.courseId))) throw forbidden("You are not enrolled in this course");
  const host = req.user!.role !== "STUDENT";
  if (host) await manage(req, s.courseId); // instructors only for their own courses
  else {
    const a = await prisma.attendance.findUnique({ where: { sessionId_userId: { sessionId: s.id, userId: req.user!.id } } });
    if (!a || !a.joinedAt) throw new HttpError(409, "Waiting for the instructor to admit you");
  }
  const u = await prisma.user.findUniqueOrThrow({ where: { id: req.user!.id }, select: { fullName: true } });
  const at = new AccessToken(config.LIVEKIT_API_KEY!, config.LIVEKIT_API_SECRET!, { identity: req.user!.id, name: u.fullName, ttl: "2h",
    metadata: JSON.stringify({ role: req.user!.role }) });
  at.addGrant({ roomJoin: true, room: s.roomName, canSubscribe: true, canPublishData: true, roomAdmin: host,
    canPublish: true, // students may use mic/camera; screen share is reserved to hosts
    canPublishSources: host ? [TrackSource.MICROPHONE, TrackSource.CAMERA, TrackSource.SCREEN_SHARE, TrackSource.SCREEN_SHARE_AUDIO] : [TrackSource.MICROPHONE, TrackSource.CAMERA] });
  res.json({ token: await at.toJwt(), url: config.LIVEKIT_URL, room: s.roomName, host });
}));

// Instructor controls
liveRouter.post("/:id/participants/:identity/remove", staffOrInstructor, ah(async (req, res) => {
  requireLivekit(); const s = await sessionFor(req); await manage(req, s.courseId);
  await roomClient().removeParticipant(s.roomName, String(req.params.identity)); await audit(req, "live.remove_participant", "LiveSession", s.id, { identity: req.params.identity }); res.json({ ok: true });
}));
liveRouter.post("/:id/participants/:identity/mute", staffOrInstructor, ah(async (req, res) => {
  requireLivekit(); const s = await sessionFor(req); await manage(req, s.courseId);
  const rc = roomClient(); const p = await rc.getParticipant(s.roomName, String(req.params.identity));
  for (const t of p.tracks) if (t.type === 0 /* AUDIO */) await rc.mutePublishedTrack(s.roomName, p.identity, t.sid, true);
  res.json({ ok: true });
}));

// Attendance register (physical or online corrections)
liveRouter.get("/:id/attendance", staffOrInstructor, ah(async (req, res) => {
  const s = await sessionFor(req); await manage(req, s.courseId);
  const enrolled = await prisma.enrollment.findMany({ where: { courseId: s.courseId, status: { in: ["ACTIVE", "COMPLETED"] }, ...(s.batchId ? { batchId: s.batchId } : {}) },
    select: { user: { select: { id: true, fullName: true, student: { select: { studentCode: true } } } } } });
  const marks = await prisma.attendance.findMany({ where: { sessionId: s.id } });
  res.json({ items: enrolled.map((e) => ({ ...e.user, status: marks.find((m) => m.userId === e.user.id)?.status ?? null })) });
}));
liveRouter.put("/:id/attendance", staffOrInstructor, ah(async (req, res) => {
  const s = await sessionFor(req); await manage(req, s.courseId);
  const { marks } = body(req, z.object({ marks: z.array(z.object({ userId: z.string(), status: z.enum(["PRESENT", "ABSENT", "LATE", "EXCUSED"]) })).min(1).max(500) }));
  await prisma.$transaction(marks.map((m) => prisma.attendance.upsert({ where: { sessionId_userId: { sessionId: s.id, userId: m.userId } },
    create: { sessionId: s.id, userId: m.userId, status: m.status, markedBy: req.user!.id, joinedAt: m.status === "PRESENT" ? new Date() : null },
    update: { status: m.status, markedBy: req.user!.id } })));
  await audit(req, "attendance.mark", "LiveSession", s.id, { count: marks.length }); res.json({ ok: true });
}));
