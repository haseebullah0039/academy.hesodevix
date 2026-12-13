/**
 * Single-process entry for Hostinger Node.js web apps (one process, one PORT).
 * Serves the Express API (/api/*, /socket.io) and the Next.js site from the same HTTP server.
 * The server starts listening immediately (Hostinger requires listen() within ~3s); while migrations,
 * seed, API loading and Next.js preparation run in the background, requests get a 503 "starting up" reply.
 * Local development keeps using `npm run dev:api` + `npm run dev:web`.
 */
const path = require("node:path");
const os = require("node:os");
const fs = require("node:fs");
const http = require("node:http");
const crypto = require("node:crypto");
const { spawn } = require("node:child_process");

const PORT = Number(process.env.PORT) || 3000;
const SITE = "https://academy.hesodevixstudio.com";
const API_DIR = path.join(__dirname, "apps", "api");
const WEB_DIR = path.join(__dirname, "apps", "web");

// Defaults must be set BEFORE the API code is required (config.ts reads process.env once).
const defaults = {
  NODE_ENV: "production",
  WEB_ORIGIN: SITE,
  PUBLIC_WEB_URL: SITE,
  API_URL: `http://127.0.0.1:${PORT}`,
  STORAGE_DIR: path.join(os.homedir(), "academy-storage"), // outside the deploy folder so uploads and keys survive redeploys
};
for (const [k, v] of Object.entries(defaults)) if (!process.env[k]) process.env[k] = v;
process.env.PORT = String(PORT);
fs.mkdirSync(process.env.STORAGE_DIR, { recursive: true });

/** JWT secrets: use the environment when valid, otherwise a persisted per-server file (never logged). */
function ensureJwtSecrets() {
  const names = ["JWT_ACCESS_SECRET", "JWT_REFRESH_SECRET"];
  const valid = (v) => typeof v === "string" && v.length >= 32;
  if (names.every((n) => valid(process.env[n]))) return;
  const file = path.join(process.env.STORAGE_DIR, ".jwt-secrets.json");
  let saved = {};
  try { saved = JSON.parse(fs.readFileSync(file, "utf8")) || {}; } catch { /* first run or unreadable: regenerate */ }
  let changed = false;
  for (const n of names) {
    if (valid(process.env[n])) continue;
    if (!valid(saved[n])) { saved[n] = crypto.randomBytes(32).toString("hex"); changed = true; }
    process.env[n] = saved[n];
  }
  if (changed) fs.writeFileSync(file, JSON.stringify(saved), { mode: 0o600 });
  console.log("[startup] JWT secrets loaded from the storage folder (not set in the environment).");
}

function run(label, args, cwd) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, args, { cwd, env: process.env, stdio: "inherit" });
    child.on("error", (e) => { console.error(`[startup] ${label} could not start: ${e.message}; continuing.`); resolve(false); });
    child.on("exit", (code, sig) => {
      if (code === 0) console.log(`[startup] ${label} OK`); else console.error(`[startup] ${label} failed (exit ${code ?? sig}); continuing.`);
      resolve(code === 0);
    });
  });
}

const isApi = (url) => url === "/api" || url.startsWith("/api/") || url.startsWith("/api?");
const STARTING_HTML = '<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="5"><title>Starting up</title>' +
  '<body style="font-family:system-ui,sans-serif;background:#120C24;color:#fff;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center">' +
  "<div><h1>HesoDevix Academy</h1><p>Starting up, try again in a few seconds.</p></div></body>";

let apiApp = null;
let apiError = null;
let handleNext = null;

const server = http.createServer((req, res) => {
  const url = req.url || "/";
  if (isApi(url)) {
    if (apiApp) return apiApp(req, res); // Express app; its notFoundHandler only ever sees /api paths
    res.writeHead(503, { "Content-Type": "application/json", "Retry-After": "5" });
    return res.end(JSON.stringify({ error: apiError ? "API unavailable: check server environment variables and logs." : "Starting up, try again in a few seconds." }));
  }
  if (handleNext) return handleNext(req, res);
  res.writeHead(503, { "Content-Type": "text/html; charset=utf-8", "Retry-After": "5" });
  res.end(STARTING_HTML);
});

// Listen immediately so the host sees the port open.
server.listen(PORT, () => console.log(`HesoDevix Academy listening on :${PORT} (starting up...)`));

(async () => {
  // 1) Migrations (idempotent). Never fatal.
  try {
    if (process.env.DATABASE_URL) {
      const prismaCli = require.resolve("prisma/build/index.js", { paths: [API_DIR, __dirname] });
      await run("prisma migrate deploy", [prismaCli, "migrate", "deploy"], API_DIR);
    } else console.error("[startup] DATABASE_URL is not set; skipping migrations.");
  } catch (e) { console.error("[startup] migrations skipped:", e.message); }

  // 2) Seed the Super Admin (idempotent) when credentials are provided.
  if (process.env.SEED_ADMIN_EMAIL && process.env.SEED_ADMIN_PASSWORD) {
    const seed = path.join(API_DIR, "dist", "prisma", "seed.js");
    if (fs.existsSync(seed)) await run("seed", [seed], API_DIR);
    else console.error("[startup] seed skipped: apps/api/dist/prisma/seed.js not found (did the build run?)");
  }

  // 3) Load the API (needs JWT secrets in the environment first). Keep the website up if it fails.
  try {
    ensureJwtSecrets();
    const app = require("./apps/api/dist/src/app").createApp();
    require("./apps/api/dist/src/realtime").initRealtime(server); // Socket.IO on /socket.io, same port
    apiApp = app;
    console.log("[startup] API ready");
  } catch (e) {
    apiError = e;
    console.error("[startup] API failed to load:", e.message);
  }

  // 4) Next.js
  try {
    const nextApp = require("next")({ dev: false, dir: WEB_DIR });
    await nextApp.prepare();
    handleNext = nextApp.getRequestHandler();
    console.log(`[startup] ready (api ${apiApp ? "ok" : "DISABLED"})`);
  } catch (e) {
    console.error("Next.js failed to start. Did `npm run build` run?", e);
  }
})();
