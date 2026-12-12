// Refuses `prisma migrate dev` (which can reset a drifted DB) when pointed at production-looking targets.
import "dotenv/config";
const url = process.env.DIRECT_URL || process.env.DATABASE_URL || "";
if (process.env.NODE_ENV === "production" || /prod/i.test(url)) {
  console.error("Refusing to run `migrate dev` against a production environment. Use `npm run db:migrate` (migrate deploy).");
  process.exit(1);
}
