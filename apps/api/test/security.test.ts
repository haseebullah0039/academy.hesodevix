import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword, sha256, stripTags, safeName, signAccess, verifyAccess } from "../src/lib/security";
import { resolveKey } from "../src/lib/storage";
import { slugify } from "../src/lib/access";
import { newCertCode } from "../src/lib/certificates";

describe("security helpers", () => {
  it("hashes and verifies passwords (bcrypt, never plain)", async () => {
    const h = await hashPassword("CorrectHorse123");
    expect(h).not.toContain("CorrectHorse123");
    expect(await verifyPassword("CorrectHorse123", h)).toBe(true);
    expect(await verifyPassword("wrong", h)).toBe(false);
  });
  it("strips HTML tags from user text", () => {
    expect(stripTags("<script>alert(1)</script>Hello <b>x</b>")).toBe("alert(1)Hello x");
  });
  it("sanitises filenames", () => expect(safeName("../../etc/pass wd.pdf")).not.toMatch(/[\/ ]/));
  it("signs and verifies access tokens, rejecting tampering", () => {
    const t = signAccess({ sub: "u1", role: "STUDENT", tv: 0 });
    expect(verifyAccess(t).sub).toBe("u1");
    expect(() => verifyAccess(t.slice(0, -2) + "xx")).toThrow();
  });
  it("sha256 is deterministic", () => expect(sha256("a")).toBe(sha256("a")));
  it("blocks storage path traversal", () => {
    expect(() => resolveKey("../../etc/passwd")).toThrow();
    expect(() => resolveKey("video/ok.mp4")).not.toThrow();
  });
  it("slugifies and generates certificate codes", () => {
    expect(slugify("UI/UX Designing")).toBe("ui-ux-designing");
    expect(newCertCode()).toMatch(/^HDA-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/);
  });
});
