// pm2 start deploy/ecosystem.config.cjs
module.exports = { apps: [
  { name: "academy-api", cwd: "apps/api", script: "dist/src/server.js", env: { NODE_ENV: "production" }, max_memory_restart: "600M" },
  { name: "academy-web", cwd: "apps/web", script: "node_modules/next/dist/bin/next", args: "start -p 3000", env: { NODE_ENV: "production" } },
] };
