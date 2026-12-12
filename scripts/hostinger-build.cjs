/**
 * Root `postinstall` hook. Hostinger always runs `npm install` at the repo root but its Node.js
 * "Build command" can be "None", so the production build is triggered from here — only when
 * BUILD_ON_INSTALL=1 is set (Hostinger env). Local/CI installs skip it.
 */
const { spawnSync } = require("node:child_process");

if (process.env.BUILD_ON_INSTALL !== "1") {
  console.log("[postinstall] skipping build (BUILD_ON_INSTALL not set)");
  process.exit(0);
}

console.log("[postinstall] BUILD_ON_INSTALL=1: running `npm run build`");
const npmCli = process.env.npm_execpath;
const result = npmCli
  ? spawnSync(process.execPath, [npmCli, "run", "build"], { stdio: "inherit", env: process.env, cwd: process.cwd() })
  : spawnSync("npm", ["run", "build"], { stdio: "inherit", env: process.env, cwd: process.cwd(), shell: process.platform === "win32" });

if (result.error) { console.error("[postinstall] could not start the build:", result.error.message); process.exit(1); }
process.exit(result.status === null ? 1 : result.status);
