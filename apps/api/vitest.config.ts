import { defineConfig } from "vitest/config";
export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    env: {
      NODE_ENV: "test",
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? "postgresql://test:test@127.0.0.1:5432/test",
      JWT_ACCESS_SECRET: "test-access-secret-0123456789abcdef0123456789",
      JWT_REFRESH_SECRET: "test-refresh-secret-0123456789abcdef012345678",
      WEB_ORIGIN: "http://localhost:3000",
      STORAGE_DIR: "./storage-test",
    },
    testTimeout: 20000,
  },
});
