import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app";

const app = createApp();

// These all fail at the authenticate middleware before touching the database,
// so they run without PostgreSQL and prove the routes are not publicly reachable.
const protectedRoutes: [string, string][] = [
  ["get", "/api/me/my-courses"], ["get", "/api/me/notifications"], ["post", "/api/me/enroll"],
  ["get", "/api/me/lessons/abcdefghijk/video"], ["get", "/api/manage/courses"], ["post", "/api/manage/courses"],
  ["get", "/api/admin/users"], ["get", "/api/admin/stats"], ["get", "/api/admin/audit-logs"], ["put", "/api/admin/settings"],
  ["post", "/api/admin/payments/abcdefghijk/review"], ["get", "/api/live"], ["post", "/api/live/abcdefghijk/token"],
  ["get", "/api/messages/conversations"], ["get", "/api/auth/me"],
  ["get", "/api/admin/certificates"], ["get", "/api/admin/certificates/abcdefghijk"], ["post", "/api/admin/certificates/issue"], ["post", "/api/admin/certificates/abcdefghijk/revoke"],
  ["post", "/api/admin/certificates/abcdefghijk/reissue"], ["get", "/api/admin/certificates/abcdefghijk/pdf"], ["post", "/api/admin/certificates/abcdefghijk/photo"],
  ["get", "/api/admin/gallery/items"], ["post", "/api/admin/gallery/items"], ["patch", "/api/admin/gallery/items/abcdefghijk"], ["delete", "/api/admin/gallery/items/abcdefghijk"],
  ["post", "/api/admin/gallery/categories"],
];

describe("unauthenticated access is rejected", () => {
  it.each(protectedRoutes)("%s %s → 401", async (method, url) => {
    const res = await (request(app) as any)[method](url).send({});
    expect(res.status).toBe(401);
  });
  it("rejects a forged/garbage bearer token", async () => {
    const res = await request(app).get("/api/admin/users").set("Authorization", "Bearer not.a.jwt");
    expect(res.status).toBe(401);
  });
  it("blocks cross-origin state-changing requests", async () => {
    const res = await request(app).post("/api/auth/logout").set("Origin", "https://evil.example");
    expect(res.status).toBe(403);
  });
  it("sets security headers and hides Express", async () => {
    const res = await request(app).get("/api/does-not-exist");
    expect(res.status).toBe(404);
    expect(res.headers["x-powered-by"]).toBeUndefined();
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
  });
  it("validates input before any DB access", async () => {
    const res = await request(app).post("/api/auth/register").send({ email: "nope", password: "short" });
    expect(res.status).toBe(400);
  });
});
