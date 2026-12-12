/**
 * Single-process entry for Hostinger Node.js web apps (one process, one PORT).
 * Serves the Express API (/api/*, /socket.io) and the Next.js site from the same HTTP server.
 * Local development keeps using `npm run dev:api` + `npm run dev:web`.
 */
const path = require("node:path");
const os = require("node:os");
const fs = require("node:fs");
const http = require("node:http");
const { spawnSync } = require("node:child_process");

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
  STORAGE_DIR: path.join(os.homedir(), "academy-storage"), // outside the deploy folder so uploads survive redeploys
};
for (const [k, v] of Object.entries(defaults)) if (!process.env[k]) process.env[k] = v;
process.env.PORT = String(PORT);
fs.mkdirSync(process.env.STORAGE_DIR, { recursive: true });

function run(label, args, cwd) {
  const r = spawnSync(process.execPath, args, { cwd, env: process.env, stdio: "inherit" });
  if (r.status !== 0) console.error(`[startup] ${label} failed (exit ${r.status ?? r.signal}); continuing.`);
  else console.log(`[startup] ${label} OK`);
}

// 1) Apply database migrations (idempotent). Never crash the server if this fails.
try {
  if (process.env.DATABASE_URL) {
    const prismaCli = require.resolve("prisma/build/index.js", { paths: [API_DIR, __dirname] });
    run("prisma migrate deploy", [prismaCli, "migrate", "deploy"], API_DIR);
  } else console.error("[startup] DATABASE_URL is not set; skipping migrations.");
} catch (e) { console.error("[startup] migrations skipped:", e.message); }

// 2) Seed the Super Admin (idempotent) when credentials are provided.
if (process.env.SEED_ADMIN_EMAIL && process.env.SEED_ADMIN_PASSWORD) {
  const seed = path.join(API_DIR, "dist", "prisma", "seed.js");
  if (fs.existsSync(seed)) run("seed", [seed], API_DIR);
  else console.error("[startup] seed skipped: apps/api/dist/prisma/seed.js not found (did the build run?)");
}

// 3) Load the API. If its environment is invalid, keep the website up and answer /api with 503.
let apiApp = null;
let initRealtime = null;
let apiError = null;
try {
  apiApp = require("./apps/api/dist/src/app").createApp();
  initRealtime = require("./apps/api/dist/src/realtime").initRealtime;
} catch (e) {
  apiError = e;
  console.error("[startup] API failed to load:", e.message);
}

const next = require("next");
const nextApp = next({ dev: false, dir: WEB_DIR });
const handleNext = nextApp.getRequestHandler();

nextApp.prepare().then(() => {
  const isApi = (url) => url === "/api" || url.startsWith("/api/") || url.startsWith("/api?");
  const server = http.createServer((req, res) => {
    if (isApi(req.url || "")) {
      if (apiApp) return apiApp(req, res); // Express app; its notFoundHandler is only reached for /api paths
      res.writeHead(503, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ error: "API unavailable: check server environment variables and logs." }));
    }
    return handleNext(req, res);
  });
  if (initRealtime) initRealtime(server); // Socket.IO on /socket.io, same port
  server.listen(PORT, () => console.log(`HesoDevix Academy listening on :${PORT} (api ${apiApp ? "ok" : "DISABLED: " + (apiError && apiError.message)})`));
}).catch((e) => { console.error("Next.js failed to start. Did `npm run build` run?", e); process.exit(1); });
