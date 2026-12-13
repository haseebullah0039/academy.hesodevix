import type { NextFunction, Request, Response } from "express";
import type { Role } from "@prisma/client";
import { prisma } from "../db";
import { HttpError, forbidden, unauthorized } from "../lib/errors";
import { verifyAccess } from "../lib/security";

export const ACCESS_COOKIE = "hda_at";
export const REFRESH_COOKIE = "hda_rt";

/** Loads the user from the access cookie (or Bearer header). Re-checks DB status + tokenVersion so suspended users / logouts take effect immediately. */
async function load(req: Request, next: NextFunction, requireApproved: boolean) {
  try {
    const bearer = req.headers.authorization?.startsWith("Bearer ") ? req.headers.authorization.slice(7) : undefined;
    const token = req.cookies?.[ACCESS_COOKIE] ?? bearer;
    if (!token) throw unauthorized();
    let claims;
    try { claims = verifyAccess(token); } catch { throw unauthorized("Session expired"); }
    const u = await prisma.user.findUnique({
      where: { id: claims.sub }, select: { id: true, role: true, status: true, tokenVersion: true, student: { select: { approvalStatus: true } } },
    });
    if (!u || u.status !== "ACTIVE" || u.tokenVersion !== claims.tv) throw unauthorized("Session no longer valid");
    const approval = u.role === "STUDENT" ? (u.student?.approvalStatus ?? "APPROVED") : undefined;
    // Student accounts must be approved by an administrator before they can touch any LMS resource (enforced here, on the server).
    if (requireApproved && approval && approval !== "APPROVED")
      throw new HttpError(403, approval === "PENDING" ? "Your registration is pending administrative verification." : "Your registration was not approved.", { code: "ACCOUNT_NOT_APPROVED", approval });
    req.user = { id: u.id, role: u.role, approval };
    next();
  } catch (e) { next(e); }
}
/** Default gate for every protected route: valid session AND (for students) an APPROVED account. */
export const authenticate = (req: Request, _res: Response, next: NextFunction) => load(req, next, true);
/** Session only — used solely by endpoints a pending/rejected student needs (their own status, password change). */
export const authenticateAnyStatus = (req: Request, _res: Response, next: NextFunction) => load(req, next, false);

/** Backend role gate. Always chain after authenticate. */
export const requireRole = (...roles: Role[]) => (req: Request, _res: Response, next: NextFunction) => {
  if (!req.user || !roles.includes(req.user.role)) return next(forbidden());
  next();
};
export const staff = requireRole("SUPER_ADMIN", "ADMIN");
export const staffOrInstructor = requireRole("SUPER_ADMIN", "ADMIN", "INSTRUCTOR");
export const superAdmin = requireRole("SUPER_ADMIN");
export const isStaff = (r: Role) => r === "SUPER_ADMIN" || r === "ADMIN";

/** Basic CSRF defence for cookie auth: state-changing requests must come from the configured web origin. */
export function originGuard(allowed: string) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
    const origin = req.headers.origin;
    if (origin && origin !== allowed) return next(forbidden("Cross-site request blocked"));
    next();
  };
}
