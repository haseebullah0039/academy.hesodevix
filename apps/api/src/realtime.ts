import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import cookie from "cookie";
import { config } from "./config";
import { prisma } from "./db";
import { verifyAccess } from "./lib/security";
import { ACCESS_COOKIE } from "./middleware/auth";

let io: Server | null = null;

export function initRealtime(http: HttpServer) {
  io = new Server(http, { cors: { origin: config.WEB_ORIGIN, credentials: true }, path: "/socket.io" });
  // Authenticate the socket from the same httpOnly cookie; never trust client-supplied user ids
  io.use(async (socket, next) => {
    try {
      const token = cookie.parse(socket.handshake.headers.cookie ?? "")[ACCESS_COOKIE];
      if (!token) return next(new Error("unauthorized"));
      const c = verifyAccess(token);
      const u = await prisma.user.findUnique({ where: { id: c.sub }, select: { id: true, status: true, tokenVersion: true } });
      if (!u || u.status !== "ACTIVE" || u.tokenVersion !== c.tv) return next(new Error("unauthorized"));
      socket.data.userId = u.id;
      next();
    } catch { next(new Error("unauthorized")); }
  });
  io.on("connection", async (socket) => {
    const userId = socket.data.userId as string;
    socket.join(`user:${userId}`);
    const mine = await prisma.conversationParticipant.findMany({ where: { conversationId: { not: "" }, userId }, select: { conversationId: true } });
    mine.forEach((m) => socket.join(`conv:${m.conversationId}`));
    socket.on("conversation:join", async (id: string, ack?: (ok: boolean) => void) => {
      const p = typeof id === "string" && await prisma.conversationParticipant.findUnique({ where: { conversationId_userId: { conversationId: id, userId } } });
      if (p) socket.join(`conv:${id}`);
      ack?.(!!p);
    });
    socket.on("typing", (id: string) => { if (socket.rooms.has(`conv:${id}`)) socket.to(`conv:${id}`).emit("typing", { conversationId: id, userId }); });
  });
  return io;
}
export const emitToConversation = (id: string, event: string, payload: unknown) => { io?.to(`conv:${id}`).emit(event, payload); };
