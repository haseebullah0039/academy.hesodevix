import { describe, expect, it } from "vitest";
import { newCertCode, maskCnic } from "../src/lib/certificates";
import { parseVideoUrl, slugify } from "../src/lib/gallery";
import { sniffMime } from "../src/lib/storage";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

describe("certificate ids", () => {
  it("are unguessable, unique and well-formed", () => {
    const ids = new Set(Array.from({ length: 2000 }, newCertCode));
    expect(ids.size).toBe(2000);
    for (const id of ids) expect(id).toMatch(/^HDA-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/);
  });
});
describe("CNIC privacy", () => {
  it("masks everything but the final digit", () => {
    expect(maskCnic("17301-1234567-9")).toBe("*****-*******-9");
    expect(maskCnic("1730112345679")).toBe("*****-*******-9");
    expect(maskCnic("17301-1234567-9")).not.toContain("1234567");
  });
  it("returns null when there is no CNIC", () => { expect(maskCnic(null)).toBeNull(); expect(maskCnic("")).toBeNull(); });
});
describe("video links", () => {
  it("accepts YouTube and Vimeo and produces embed URLs", () => {
    expect(parseVideoUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")?.embedUrl).toBe("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
    expect(parseVideoUrl("https://youtu.be/dQw4w9WgXcQ")?.embedUrl).toContain("dQw4w9WgXcQ");
    expect(parseVideoUrl("https://vimeo.com/123456789")?.embedUrl).toBe("https://player.vimeo.com/video/123456789");
  });
  it("rejects other hosts, http and junk", () => {
    for (const u of ["http://youtube.com/watch?v=dQw4w9WgXcQ", "https://evil.example/watch?v=dQw4w9WgXcQ", "javascript:alert(1)", "not a url", "https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ"])
      expect(parseVideoUrl(u)).toBeNull();
  });
  it("slugifies category names", () => { expect(slugify("Workshops & Seminars")).toBe("workshops-and-seminars"); });
});
describe("upload content sniffing", () => {
  const tmp = (bytes: number[]) => { const f = path.join(os.tmpdir(), `sniff-${Math.random().toString(36).slice(2)}`); fs.writeFileSync(f, Buffer.from([...bytes, ...new Array(16).fill(0)])); return f; };
  it("detects real image types by magic bytes", () => {
    expect(sniffMime(tmp([0x89, 0x50, 0x4e, 0x47]))).toBe("image/png");
    expect(sniffMime(tmp([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
  });
  it("rejects a script renamed to an image", () => { expect(sniffMime(tmp([...Buffer.from("<script>alert(1)</script>")]))).toBeNull(); });
});
