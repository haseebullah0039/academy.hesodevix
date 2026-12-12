import { Router } from "express";
import fs from "node:fs";
import { z } from "zod";
import { prisma } from "../db";
import { ah } from "../lib/async";
import { badRequest, forbidden, notFound } from "../lib/errors";
import { keyFor, resolveKey, uploader } from "../lib/storage";
import { stripTags } from "../lib/security";
import { authenticate, isStaff } from "../middleware/auth";
import { body, idParam } from "../middleware/validate";
import { emitToConversation } from "../realtime";

export const messageRouter = Router();
messageRouter.use(authenticate);

async function assertMember(conversationId: string, userId: string) {
  const p = await prisma.conversationParticipant.findUnique({ where: { conversationId_userId: { conversationId, userId } } });
  if (!p) throw forbidden("You are not part of this conversation");
}

messageRouter.get("/conversations", ah(async (req, res) => {
  const items = await prisma.conversation.findMany({ where: { participants: { some: { userId: req.user!.id } } }, orderBy: { updatedAt: "desc" },
    include: { participants: { include: { user: { select: { id: true, fullName: true, role: true, avatarUrl: true } } } }, messages: { orderBy: { createdAt: "desc" }, take: 1 } } });
  const unread = await Promise.all(items.map((c) => prisma.message.count({ where: { conversationId: c.id, senderId: { not: req.user!.id }, readAt: null } })));
  res.json({ items: items.map((c, i) => ({ ...c, unread: unread[i] })) });
}));

/** Students may message only instructors/staff; support conversations route to staff. */
messageRouter.post("/conversations", ah(async (req, res) => {
  const d = body(req, z.object({ type: z.enum(["DIRECT", "SUPPORT"]).default("DIRECT"), recipientId: z.string().optional(), subject: z.string().max(140).optional(), message: z.string().min(1).max(4000) }));
  let recipients: string[] = [];
  if (d.type === "SUPPORT") {
    recipients = (await prisma.user.findMany({ where: { role: { in: ["SUPER_ADMIN", "ADMIN"] }, status: "ACTIVE" }, select: { id: true } })).map((u) => u.id);
  } else {
    if (!d.recipientId) throw badRequest("recipientId required");
    const r = await prisma.user.findFirst({ where: { id: d.recipientId, status: "ACTIVE" } }); if (!r) throw notFound("Recipient not found");
    if (req.user!.role === "STUDENT" && r.role === "STUDENT") throw forbidden("Students can only message instructors or support");
    recipients = [r.id];
  }
  const ids = [...new Set([req.user!.id, ...recipients])];
  const c = await prisma.conversation.create({ data: { type: d.type, subject: d.subject && stripTags(d.subject),
    participants: { create: ids.map((userId) => ({ userId })) }, messages: { create: { senderId: req.user!.id, body: stripTags(d.message) } } } });
  await prisma.notification.createMany({ data: recipients.map((userId) => ({ userId, title: "New message", body: stripTags(d.message).slice(0, 120), link: "/dashboard/messages" })) });
  res.status(201).json({ conversation: c });
}));

messageRouter.get("/conversations/:id/messages", ah(async (req, res) => {
  const id = idParam(req); await assertMember(id, req.user!.id);
  const items = await prisma.message.findMany({ where: { conversationId: id }, orderBy: { createdAt: "asc" }, take: 500,
    include: { sender: { select: { id: true, fullName: true } } } });
  const now = new Date();
  await prisma.message.updateMany({ where: { conversationId: id, senderId: { not: req.user!.id }, readAt: null }, data: { readAt: now } });
  await prisma.conversationParticipant.update({ where: { conversationId_userId: { conversationId: id, userId: req.user!.id } }, data: { lastReadAt: now } });
  emitToConversation(id, "message:read", { conversationId: id, by: req.user!.id, at: now });
  res.json({ items });
}));

messageRouter.post("/conversations/:id/messages", uploader("attachment").single("file"), ah(async (req, res) => {
  const id = idParam(req); await assertMember(id, req.user!.id);
  const text = stripTags(String(req.body.body ?? "")).slice(0, 4000);
  if (!text && !req.file) throw badRequest("Message is empty");
  const m = await prisma.message.create({ data: { conversationId: id, senderId: req.user!.id, body: text,
    attachmentKey: req.file ? keyFor("attachment", req.file.filename) : undefined, attachmentName: req.file ? stripTags(req.file.originalname).slice(0, 120) : undefined },
    include: { sender: { select: { id: true, fullName: true } } } });
  await prisma.conversation.update({ where: { id }, data: { updatedAt: new Date() } });
  emitToConversation(id, "message:new", m);
  const others = await prisma.conversationParticipant.findMany({ where: { conversationId: id, userId: { not: req.user!.id } } });
  await prisma.notification.createMany({ data: others.map((o) => ({ userId: o.userId, title: "New message", body: text.slice(0, 120) || "Attachment", link: "/dashboard/messages" })) });
  res.status(201).json({ item: m });
}));

messageRouter.get("/attachments/:messageId", ah(async (req, res) => {
  const m = await prisma.message.findUnique({ where: { id: idParam(req, "messageId") } });
  if (!m?.attachmentKey) throw notFound();
  await assertMember(m.conversationId, req.user!.id);
  const p = resolveKey(m.attachmentKey); if (!fs.existsSync(p)) throw notFound();
  res.download(p, m.attachmentName ?? "attachment");
}));

// Staff directory for "message instructor"
messageRouter.get("/instructors", ah(async (_req, res) => {
  res.json({ items: await prisma.user.findMany({ where: { role: "INSTRUCTOR", status: "ACTIVE" }, select: { id: true, fullName: true } }) });
}));
void isStaff;
