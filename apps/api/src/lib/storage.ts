import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import multer from "multer";
import { config } from "../config";
import { badRequest } from "./errors";
import { safeName } from "./security";

export const storageRoot = path.resolve(config.STORAGE_DIR);
fs.mkdirSync(storageRoot, { recursive: true });

export const ALLOWED: Record<string, string[]> = {
  video: ["video/mp4", "video/webm"],
  material: ["application/pdf", "application/zip", "image/png", "image/jpeg",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "text/plain"],
  image: ["image/png", "image/jpeg", "image/webp"],
  certphoto: ["image/png", "image/jpeg", "image/webp"],
  gallery: ["image/png", "image/jpeg", "image/webp", "video/mp4", "video/webm"],
  proof: ["image/png", "image/jpeg", "application/pdf"],
  attachment: ["image/png", "image/jpeg", "application/pdf", "text/plain", "application/zip"],
};

/** Disk upload under storage/<kind>/. Type is checked against a per-kind allow-list. Files are never served statically. */
export function uploader(kind: keyof typeof ALLOWED) {
  const dir = path.join(storageRoot, kind);
  fs.mkdirSync(dir, { recursive: true });
  return multer({
    storage: multer.diskStorage({
      destination: dir,
      filename: (_r, f, cb) => cb(null, `${crypto.randomUUID()}-${safeName(f.originalname)}`),
    }),
    limits: { fileSize: config.MAX_UPLOAD_MB * 1024 * 1024, files: 1 },
    fileFilter: (_r, f, cb) =>
      ALLOWED[kind].includes(f.mimetype) ? cb(null, true) : cb(badRequest(`File type ${f.mimetype} is not allowed`)),
  });
}

export const keyFor = (kind: string, filename: string) => `${kind}/${filename}`;
/** Resolve a stored key to an absolute path, refusing traversal outside the storage root. */
export function resolveKey(key: string) {
  const p = path.resolve(storageRoot, key);
  if (!p.startsWith(storageRoot + path.sep)) throw badRequest("Invalid file key");
  return p;
}

/** Magic-byte check: the client-supplied MIME type alone is not trusted for images/videos. */
export function sniffMime(file: string): string | null {
  const b = Buffer.alloc(16);
  const fd = fs.openSync(file, "r");
  try { fs.readSync(fd, b, 0, 16, 0); } finally { fs.closeSync(fd); }
  if (b[0] === 0x89 && b.toString("latin1", 1, 4) === "PNG") return "image/png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return "image/webp";
  if (b.toString("latin1", 4, 8) === "ftyp") return "video/mp4";
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return "video/webm";
  return null;
}
/** Verifies an uploaded file's real type; deletes it and throws if it does not match the allow-list. */
export function assertRealType(file: Express.Multer.File, kind: keyof typeof ALLOWED) {
  const real = sniffMime(file.path);
  if (!real || !ALLOWED[kind].includes(real)) { fs.rmSync(file.path, { force: true }); throw badRequest("The file content does not match an allowed type"); }
  return real;
}
