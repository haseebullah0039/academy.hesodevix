import type { NextFunction, Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { MulterError } from "multer";
import { HttpError } from "../lib/errors";
import { isProd } from "../config";

export function notFoundHandler(_req: Request, res: Response) {
  res.status(404).json({ error: "Route not found" });
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) return void res.status(err.status).json({ error: err.message, details: err.details });
  if (err instanceof MulterError) return void res.status(400).json({ error: err.message });
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") return void res.status(409).json({ error: "A record with those details already exists" });
    if (err.code === "P2025") return void res.status(404).json({ error: "Record not found" });
    if (err.code === "P2003") return void res.status(409).json({ error: "This record is referenced by other data" });
  }
  console.error(err);
  res.status(500).json({ error: "Internal server error", ...(isProd ? {} : { detail: String(err) }) });
}
