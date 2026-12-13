import { describe, expect, it } from "vitest";
import { feeCents } from "../src/lib/fees";

describe("mode-specific fees", () => {
  const c = { onlinePriceCents: 1000, physicalPriceCents: 3000, priceCents: 500 };
  it("online and physical use their own fee", () => { expect(feeCents(c, "ONLINE")).toBe(1000); expect(feeCents(c, "PHYSICAL")).toBe(3000); });
  it("falls back to the legacy price only when a mode fee is not configured", () => {
    expect(feeCents({ ...c, physicalPriceCents: null }, "PHYSICAL")).toBe(500); expect(feeCents({ onlinePriceCents: null, physicalPriceCents: null, priceCents: 0 }, "ONLINE")).toBe(0);
  });
});
