# Testing report — HesoDevix Academy

Run on Windows, Node 24, no PostgreSQL / LiveKit / SMTP available on the build machine.

## Passed
| Check | Command | Result |
|---|---|---|
| Prisma schema validation | `npx prisma validate` | valid |
| Prisma client generation | `npx prisma generate` | v6.19.3 generated |
| Initial migration SQL | `prisma migrate diff --from-empty` | 39 tables, FK/cascade rules generated (not yet applied to a DB) |
| API TypeScript | `tsc --noEmit` | 0 errors |
| Web TypeScript | `tsc --noEmit` | 0 errors |
| ESLint (web) | during `next build` | passes; warnings only (unused-expression style) |
| Production build (web) | `next build` | 47 routes built |
| Unit/security tests | `vitest` | 7 passed (bcrypt, JWT tamper, sanitising, path traversal, slug/cert code) |
| Authorization tests (no DB needed) | `vitest` | 19 passed: 15 protected routes → 401 when anonymous, forged bearer → 401, cross-origin POST → 403, security headers, input validation → 400 |

## Written but NOT run (blocked: needs PostgreSQL)
`apps/api/test/integration.test.ts` (3 tests, skipped unless `TEST_DATABASE_URL` is set): register/login, student → admin 403, role self-assignment ignored, non-enrolled student denied course content, public course payload leaks no `videoKey`.
Run on a disposable DB: `TEST_DATABASE_URL=postgresql://... npx prisma migrate deploy && npm test -w apps/api`.

## Not tested at all (blocked by external services / not yet exercised)
- Applying the migration and seed to a real database
- Registration/verification/reset emails (needs SMTP)
- LiveKit room creation, token acceptance, screen share, mute/remove (needs LiveKit credentials)
- Socket.IO real-time delivery end-to-end, file upload/streaming with real files
- PDF certificate rendering output (code path unexecuted), payment/refund flows, referral commissions
- Browser/visual QA, responsive checks, Lighthouse / Core Web Vitals
- Load and penetration testing
