import type { Request } from "express";
import { prisma } from "../db";
import { forbidden, notFound } from "./errors";
import { isStaff } from "../middleware/auth";

export const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

/** Staff may manage any course; an instructor only the courses assigned to their profile. */
export async function assertCourseManage(req: Request, courseId: string) {
  const c = await prisma.course.findUnique({ where: { id: courseId }, select: { id: true, instructor: { select: { userId: true } } } });
  if (!c) throw notFound("Course not found");
  if (isStaff(req.user!.role)) return c;
  if (req.user!.role === "INSTRUCTOR" && c.instructor?.userId === req.user!.id) return c;
  throw forbidden();
}

/** A student may open protected content only with an ACTIVE/COMPLETED enrollment (staff and the course's instructor always may). */
export async function canAccessCourse(req: Request, courseId: string) {
  const role = req.user!.role;
  if (isStaff(role)) return true;
  if (role === "INSTRUCTOR") {
    const c = await prisma.course.findFirst({ where: { id: courseId, instructor: { userId: req.user!.id } }, select: { id: true } });
    return !!c;
  }
  const e = await prisma.enrollment.findUnique({ where: { userId_courseId: { userId: req.user!.id, courseId } }, select: { status: true } });
  return !!e && (e.status === "ACTIVE" || e.status === "COMPLETED");
}
export async function assertCourseAccess(req: Request, courseId: string) {
  if (!(await canAccessCourse(req, courseId))) throw forbidden("You are not enrolled in this course");
}
