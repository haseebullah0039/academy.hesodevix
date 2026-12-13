# Deploying on Hostinger (Business Web Hosting, Node.js web app)

Hostinger runs **one** Node.js process on **one** port. The root [`server.js`](../server.js) therefore serves everything from that process:
the Express API (`/api/*`), Socket.IO (`/socket.io`) and the Next.js website (all other paths). There is no nginx or pm2.

## 1. Create the MySQL database (hPanel)
1. hPanel → **Databases → Management** → create a database, a user and a password.
2. Your `DATABASE_URL` is `mysql://DB_USER:DB_PASSWORD@localhost:3306/DB_NAME` (URL-encode special characters in the password, e.g. `@` → `%40`).

## 2. Connect the app
Websites → **Add website → Node.js Apps → Import Git repository** (`haseebullah0039/academy.hesodevix`, branch `main`).

| Setting | Value |
|---|---|
| Framework preset | Other / Express |
| Node.js version | 20 or newer |
| Build command | `None` is fine: the build runs from `postinstall` when `BUILD_ON_INSTALL=1` is set (or choose `npm run build` if offered) |
| Entry file | `server.js` |
| Start command (if asked) | `npm start` |
| Root directory | `./` |

## 3. Environment variables
Add every variable from [`.env.hostinger.example`](../.env.hostinger.example) in the app's **Environment variables** section. Set **`BUILD_ON_INSTALL=1`** so the production build runs during Hostinger's `npm install` (local installs skip it). Required: `DATABASE_URL`, `WEB_ORIGIN`, `PUBLIC_WEB_URL`, `NEXT_PUBLIC_SITE_URL`, `NODE_ENV=production`. Add `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` to create the first Super Admin.
`JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` are **optional**: when missing (or shorter than 32 characters) `server.js` generates them once and stores them in `~/academy-storage/.jwt-secrets.json` (mode 600, never logged), so they survive redeploys. Set your own to control rotation.
`NEXT_PUBLIC_SITE_URL` is baked in at build time, so set it **before** deploying.

## 4. Deploy
Push to `main` (auto-deploy) or press **Deploy**. What happens:
1. **Build** (runs from `postinstall` because `BUILD_ON_INSTALL=1`; same as `npm run build`): `prisma generate` + `tsc` for the API, then `next build` for the website.
2. **Start** (`node server.js`): applies migrations (`prisma migrate deploy`), seeds the Super Admin when the seed variables are set (idempotent), then starts the single HTTP server.

The server starts listening immediately (Hostinger requires `listen()` within ~3 seconds). While migrations, the seed and Next.js start up, requests get a `503 "Starting up, try again in a few seconds"` (JSON for `/api/*`), and normal routing begins once everything is ready.

Startup problems never crash the process silently: a failed migration is logged and the site still starts; if the API environment is invalid, the website loads and `/api/*` answers `503` until the variables are fixed (see the app **Logs**).

## 5. Verify
- `https://academy.hesodevixstudio.com/` → site loads.
- `https://academy.hesodevixstudio.com/api/health` → `{"ok":true,"db":true,...}`.
- `https://academy.hesodevixstudio.com/socket.io/?EIO=4&transport=polling` → 200 (the chat client starts on long-polling and upgrades to WebSocket if the proxy allows it).
- Log in at `/login` with the seeded admin.

## Uploads
`STORAGE_DIR` defaults to `~/academy-storage` (outside the deploy folder) so videos, materials, payment proofs and avatars survive redeploys. Include that folder in your backups.

## Notes
- Local development is unchanged: `npm run dev:api` and `npm run dev:web` (see `apps/api/.env.example`).
- `deploy/` (nginx + pm2) is only for a self-managed VPS with a reverse proxy and is not used on Hostinger.
- Change the Super Admin password after first login; rotate JWT secrets only when you accept logging everyone out.
- LiveKit (live classroom) is optional; without it the live-class pages stay disabled.
