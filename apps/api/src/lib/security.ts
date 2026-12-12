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
