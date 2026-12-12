import type { Request } from "express";
import { prisma } from "../db";

export async function audit(req: Request, action: string, entity: string, entityId?: string, meta?: object) {
  try {
    await prisma.auditLog.create({
      data: { actorId: req.user?.id ?? null, action, entity, entityId, meta: meta as object | undefined, ip: req.ip },
    });
  } catch (e) {
    console.error("audit log failed", e);
  }
}
