# HesoDevix Academy

Learning management system and website for **HesoDevix Academy**, an initiative of **HesoDevix Studio**
(https://hesodevixstudio.com). Founder & lead instructor: Haseebullah (https://haseebullah.pro).
Production site: https://academy.hesodevixstudio.com

## Structure
```
apps/api   Express + Prisma (PostgreSQL) REST API, Socket.IO chat, LiveKit token service
apps/web   Next.js 15 (App Router) + Tailwind + Framer Motion public site, student dashboard, admin/instructor panel
deploy/    nginx, pm2, backup script
docs/      DEPLOYMENT.md, TESTING.md
```

## Local development
```bash
npm install
cp apps/api/.env.example apps/api/.env      # set DATABASE_URL (Neon/Supabase/local Postgres) + secrets
cp apps/web/.env.example apps/web/.env.local
npm run db:migrate      # applies committed migrations (safe: never resets data)
npm run db:seed
npm run dev:api     # http://localhost:4000
npm run dev:web     # http://localhost:3000
```

Roles: `SUPER_ADMIN`, `ADMIN`, `INSTRUCTOR`, `STUDENT`. All authorisation is enforced in the API; the UI only hides things for convenience.
See `docs/DEPLOYMENT.md` and `docs/TESTING.md`.
