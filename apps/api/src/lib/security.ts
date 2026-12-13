import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import type { Role } from "@prisma/client";
import { config } from "../config";

export const hashPassword = (p: string) => bcrypt.hash(p, 12);
export const verifyPassword = (p: string, h: string) => bcrypt.compare(p, h);
export const sha256 = (s: string) => crypto.createHash("sha256").update(s).digest("hex");
export const randomToken = (bytes = 32) => crypto.randomBytes(bytes).toString("base64url");

export interface AccessClaims { sub: string; role: Role; tv: number }
export const signAccess = (c: AccessClaims) =>
  jwt.sign(c, config.JWT_ACCESS_SECRET, { expiresIn: "15m" });
export const verifyAccess = (t: string) => jwt.verify(t, config.JWT_ACCESS_SECRET) as AccessClaims & jwt.JwtPayload;

// Safe string used for filenames/storage keys
export const safeName = (n: string) => n.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);

/** Strip HTML tags from free text so stored content cannot carry markup (XSS defence in depth; React also escapes). */
export const stripTags = (s: string) => s.replace(/<[^>]*>/g, "").trim();

/** Pakistani CNIC: accepts 13 digits with or without dashes; returns the 13 digits, or null when invalid. */
export function normalizeCnic(v: string): string | null {
  const t = v.trim();
  if (!/^(\d{5}-\d{7}-\d|\d{13})$/.test(t)) return null;
  const d = t.replace(/\D/g, "");
  return /^[1-7]/.test(d) ? d : null; // first digit is the province/region code (1–7)
}
export const formatCnic = (d?: string | null) => (d && d.length === 13 ? `${d.slice(0, 5)}-${d.slice(5, 12)}-${d.slice(12)}` : d ?? "");
/** Pakistani mobile: 03XXXXXXXXX, +923XXXXXXXXX or 923XXXXXXXXX (spaces/dashes tolerated). Returns the canonical 03XXXXXXXXX form. */
export function normalizeMobile(v: string): string | null {
  const t = v.replace(/[\s-]/g, "");
  const m = t.match(/^(?:\+92|0092|92|0)(3\d{9})$/);
  return m ? `0${m[1]}` : null;
}
