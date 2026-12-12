import "dotenv/config";
import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().min(1),
  WEB_ORIGIN: z.string().url().default("http://localhost:3000"),
  PUBLIC_WEB_URL: z.string().url().default("http://localhost:3000"),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  COOKIE_DOMAIN: z.string().optional(),
  LIVEKIT_URL: z.string().optional(),
  LIVEKIT_API_KEY: z.string().optional(),
  LIVEKIT_API_SECRET: z.string().optional(),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  MAIL_FROM: z.string().default("HesoDevix Academy <contact@hesodevixstudio.com>"),
  STORAGE_DIR: z.string().default("./storage"),
  MAX_UPLOAD_MB: z.coerce.number().default(50),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  // Throw (not process.exit) so a host that embeds the API (root server.js) can keep the website up and report the problem on /api.
  const fields = parsed.error.flatten().fieldErrors;
  console.error("Invalid environment:", fields);
  throw new Error(`Invalid environment: missing or invalid ${Object.keys(fields).join(", ")}`);
}
export const config = parsed.data;
export const isProd = config.NODE_ENV === "production";
export const livekitConfigured = !!(config.LIVEKIT_URL && config.LIVEKIT_API_KEY && config.LIVEKIT_API_SECRET);
