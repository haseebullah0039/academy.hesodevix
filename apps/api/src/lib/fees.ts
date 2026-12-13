/** Mode-specific fee. Falls back to the legacy single price only where it was configured (payments); never invented. */
export function feeCents(c: { onlinePriceCents: number | null; physicalPriceCents: number | null; priceCents: number }, mode: "ONLINE" | "PHYSICAL" | "HYBRID") {
  if (mode === "PHYSICAL") return c.physicalPriceCents ?? c.priceCents;
  return c.onlinePriceCents ?? c.priceCents;
}
