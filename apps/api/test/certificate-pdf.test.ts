import { describe, expect, it, vi } from "vitest";
import QRCode from "qrcode";
import jsQR from "jsqr";
import { newCertCode } from "../src/lib/certificates";

const code = newCertCode();
vi.mock("../src/db", () => ({ prisma: { certificate: { findUniqueOrThrow: async () => ({ id: "x", code, issuedAt: new Date("2026-01-15"), revokedAt: null, fatherName: "Father Name", durationText: "12 weeks", batchName: "Morning Batch",
  photoKey: null, user: { fullName: "Test Student" }, course: { title: "Web Development" }, template: null }) } } }));

describe("certificate PDF + QR", () => {
  for (const design of ["classic", "modern"] as const) {
    it(`renders a valid ${design} PDF`, async () => {
      const { renderCertificatePdf } = await import("../src/lib/certificates");
      const pdf = await renderCertificatePdf("x", design);
      expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
      expect(pdf.length).toBeGreaterThan(3000);
    });
  }
  it("QR code encodes /verify/<ID> and can be scanned back", () => {
    const url = `https://academy.hesodevixstudio.com/verify/${code}`;
    const qr = QRCode.create(url, { errorCorrectionLevel: "M" });
    const n = qr.modules.size, s = 6, q = 4, dim = (n + q * 2) * s;
    const px = new Uint8ClampedArray(dim * dim * 4).fill(255);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.modules.get(x, y))
      for (let dy = 0; dy < s; dy++) for (let dx = 0; dx < s; dx++) { const i = (((y + q) * s + dy) * dim + (x + q) * s + dx) * 4; px[i] = px[i + 1] = px[i + 2] = 0; }
    expect(jsQR(px, dim, dim)?.data).toBe(url);
  });
});
