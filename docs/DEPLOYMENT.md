# HesoDevix Academy — Deployment Guide

Target: **https://academy.hesodevixstudio.com** (separate from the parent site at hesodevixstudio.com).

## 0. Hosting requirements (verify before buying/choosing)
The academy is **not a static site**. The host must provide:
| Need | Why | Typical fit |
|---|---|---|
| Long-running **Node.js ≥ 20** processes (2: API + Next.js) | Express API, Socket.IO, Next server | VPS (Hetzner/DigitalOcean/Contabo), Railway, Render, Fly.io |
| **WebSocket** support through the proxy | Socket.IO chat | nginx config in `deploy/nginx.academy.conf` |
| **PostgreSQL 14+** | primary database | Neon or Supabase (hosted) or self-managed |
| **Persistent disk** (or S3-compatible storage) | videos, materials, payment proofs | VPS disk; see "Storage" |
| **LiveKit** server | real WebRTC classrooms | LiveKit Cloud (easiest) or self-hosted (needs UDP ports + TURN) |
| SMTP provider | verification/reset emails | any (Brevo, Zoho, SES …) |

> Shared cPanel/PHP hosting **cannot** run this. If the parent site is on such hosting, host the academy on a VPS/PaaS and point only the `academy` DNS record at it — the parent site is untouched.

## 1. DNS
Create an **A record** `academy` → server IP (or a CNAME to your PaaS). Do not touch the apex/`www` records.

## 2. Database (Neon or Supabase)
1. Create a PostgreSQL project. Copy the connection string (`?sslmode=require`).
2. Put the **pooled** URL (host has `-pooler`, add `&pgbouncer=true&connect_timeout=15`) in `DATABASE_URL` and the **direct** URL in `DIRECT_URL` (used by migrations). Use separate Neon projects/branches for development, production and test.
3. Apply migrations (non-destructive; only applies pending migrations):
   ```bash
   npm ci
   npm run db:migrate          # prisma migrate deploy
   npm run db:seed             # idempotent: categories, settings, payment-method slots, Super Admin
   ```
   Never use `prisma migrate reset` or `db push --force-reset` against a database that holds real data.
4. **Migrations** are committed in `apps/api/prisma/migrations/` (initial schema: `20261212000000_init`). Production only ever runs `prisma migrate deploy`. After changing `schema.prisma` locally, create a new migration on a *development* database with `cd apps/api && npx prisma migrate dev --name <change>` and commit it.

## 3. Environment variables
`apps/api/.env` (see `.env.example`): `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` (≥32 random chars each: `openssl rand -base64 48`), `WEB_ORIGIN=https://academy.hesodevixstudio.com`, `PUBLIC_WEB_URL` (same), `LIVEKIT_*`, `SMTP_*`, `MAIL_FROM`, `STORAGE_DIR`, `MAX_UPLOAD_MB`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` (remove after first seed).

`apps/web/.env.local`: `API_URL=http://127.0.0.1:4000`, `NEXT_PUBLIC_SITE_URL=https://academy.hesodevixstudio.com`, leave `NEXT_PUBLIC_SOCKET_URL` **empty** (nginx serves `/socket.io` on the same origin).

## 4. Build & run
```bash
npm ci
npm run build                 # prisma generate + tsc (api) and next build (web)
npm i -g pm2
pm2 start deploy/ecosystem.config.cjs && pm2 save && pm2 startup
```

## 5. SSL
```bash
sudo apt install nginx certbot python3-certbot-nginx
sudo cp deploy/nginx.academy.conf /etc/nginx/sites-available/academy.hesodevixstudio.com
sudo ln -s /etc/nginx/sites-available/academy.hesodevixstudio.com /etc/nginx/sites-enabled/
sudo certbot --nginx -d academy.hesodevixstudio.com     # issues + auto-renews
sudo nginx -t && sudo systemctl reload nginx
```
(Comment out the 443 block until the certificate exists, or run certbot first with a plain port-80 server block.)

## 6. LiveKit
**LiveKit Cloud:** create a project at livekit.io → copy `wss://<project>.livekit.cloud`, API key and secret into `LIVEKIT_URL/KEY/SECRET`. No other setup.
**Self-hosted:** follow LiveKit's deployment guide (needs a domain, TLS, UDP 50000-60000 / 443 TCP-TURN). The API only needs the URL + key + secret.
Health check: `GET /api/health` returns `"livekit": true` when credentials are present. Credentials are never sent to browsers; browsers only receive short-lived (2 h), per-user room tokens issued after enrolment checks.

## 7. Email
Set `SMTP_HOST/PORT/USER/PASS`. `MAIL_FROM` defaults to `HesoDevix Academy <contact@hesodevixstudio.com>`. Configure SPF/DKIM for hesodevixstudio.com at your DNS/mail provider so messages are not marked as spam.
Without SMTP in **production**, new students stay `PENDING` (cannot log in) because verification mail cannot be sent. In development with no SMTP, registration auto-activates for convenience.

## 8. File storage
Default: local disk at `STORAGE_DIR` (private; never served statically). Videos stream through `/api/me/lessons/:id/video` after an enrolment check; materials/proofs only via authorised endpoints. Only avatars are public.
For scale, mount a larger volume or replace `src/lib/storage.ts` with an S3-compatible driver (R2/B2/S3) — all callers use `keyFor`/`resolveKey`.

## 9. Backups
`deploy/backup.sh` (cron daily) dumps PostgreSQL in custom format and archives uploads; keep 14 days locally **and copy off-site**. Neon/Supabase also offer point-in-time restore — enable it. Test a restore (`pg_restore --clean --if-exists -d <scratch-db> db-YYYY-MM-DD.dump`) at least once.

## 10. Post-deploy checklist
- [ ] `curl https://academy.hesodevixstudio.com/api/health` → `{"ok":true,"db":true,"livekit":true}`
- [ ] Log in as Super Admin, change the seeded password, then remove `SEED_ADMIN_*` from `.env`
- [ ] Admin → Payments: enter real Easypaisa/JazzCash/bank instructions and activate them
- [ ] Create categories' first courses with real prices; publish
- [ ] Review and finalise Privacy Policy & Terms with the academy owner
- [ ] Schedule a test live class with a second browser/device

## Integration tests (separate disposable database)
Set `TEST_DATABASE_URL` (a Neon branch, never production) then run `npm run test:integration -w apps/api`. It refuses to run if the URL equals `DATABASE_URL`/`DIRECT_URL` or contains "prod", applies migrations to the test DB only, then runs the DB-backed tests.
