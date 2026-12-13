import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";
import path from "node:path";
import fs from "node:fs";
import { config, isProd } from "./config";
import { storageRoot } from "./lib/storage";
import { errorHandler, notFoundHandler } from "./middleware/error";
import { originGuard } from "./middleware/auth";
import { authRouter } from "./routes/auth";
import { studentVerification } from "./routes/student-verification";
import { publicRouter } from "./routes/public";
import { studentRouter } from "./routes/student";
import { catalogAdmin } from "./routes/catalog-admin";
import { adminOps } from "./routes/admin-ops";
import { adminExtra } from "./routes/admin-extra";
import { liveRouter } from "./routes/live";
import { messageRouter } from "./routes/messages";
import { prisma } from "./db";
import { livekitConfigured } from "./config";

export function createApp() {
  const app = express();
  app.set("trust proxy", 1);
  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({ origin: config.WEB_ORIGIN, credentials: true }));
  app.use(rateLimit({ windowMs: 60_000, limit: 300, standardHeaders: true, legacyHeaders: false }));
  app.use(express.json({ limit: "100kb" }));
  app.use(cookieParser());
  app.use("/api", originGuard(config.WEB_ORIGIN));

  app.get("/api/health", async (_req, res) => {
    let db = false;
    try { await prisma.$queryRaw`SELECT 1`; db = true; } catch { /* reported below */ }
    res.status(db ? 200 : 503).json({ ok: db, db, livekit: livekitConfigured, env: isProd ? "production" : "development" });
  });

  // Avatars are the only publicly readable uploads; all other files go through authorised endpoints
  app.get("/api/files/avatar/:name", (req, res) => {
    const name = String(req.params.name);
    if (!/^[\w.-]+$/.test(name)) return void res.status(400).end();
    const p = path.join(storageRoot, "image", name);
    if (!fs.existsSync(p)) return void res.status(404).end();
    res.set("Cross-Origin-Resource-Policy", "cross-origin").sendFile(p);
  });

  app.use("/api/auth", authRouter);
  app.use("/api/public", publicRouter);
  app.use("/api/me", studentRouter);
  app.use("/api/manage", catalogAdmin);
  app.use("/api/admin/student-verification", studentVerification);
  app.use("/api/admin", adminExtra);
  app.use("/api/admin", adminOps);
  app.use("/api/live", liveRouter);
  app.use("/api/messages", messageRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
