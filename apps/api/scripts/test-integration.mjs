// Runs migrations on the TEST database only, then the DB-backed tests. Never touches DATABASE_URL.
import "dotenv/config";
import { spawnSync } from "node:child_process";
const test = process.env.TEST_DATABASE_URL;
if (!test) { console.error("Set TEST_DATABASE_URL (a separate, disposable database, e.g. a Neon branch)."); process.exit(1); }
const same = [process.env.DATABASE_URL, process.env.DIRECT_URL].filter(Boolean).includes(test);
if (same || /prod/i.test(test)) { console.error("TEST_DATABASE_URL must not equal DATABASE_URL/DIRECT_URL or look like production."); process.exit(1); }
const env = { ...process.env, DATABASE_URL: test, DIRECT_URL: process.env.TEST_DIRECT_URL || test };
for (const cmd of ["npx prisma migrate deploy", "npx vitest run test/integration.test.ts"]) {
  const r = spawnSync(cmd, { stdio: "inherit", shell: true, env });
  if (r.status !== 0) process.exit(r.status ?? 1);
}
