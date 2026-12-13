import { formatPrice } from "@/lib/api";

export const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export type CourseFees = { online: number | null; physical: number | null };

/** Which learning modes the course is offered in. */
export const offersOnline = (c: { mode: string }) => c.mode === "ONLINE" || c.mode === "HYBRID";
export const offersPhysical = (c: { mode: string }) => c.mode === "PHYSICAL" || c.mode === "HYBRID";

/** Mode fee as configured by the admin; null when not configured (never invented). */
export const modeFee = (c: { onlinePriceCents?: number | null; physicalPriceCents?: number | null; isFree?: boolean; currency: string }, mode: "ONLINE" | "PHYSICAL") => {
  const v = mode === "ONLINE" ? c.onlinePriceCents : c.physicalPriceCents;
  if (v === null || v === undefined) return c.isFree ? "Free" : null;
  return formatPrice(v, c.currency, v === 0);
};

export const fmtTime = (t: string) => { const [h, m] = t.split(":").map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`; };
export const batchSchedule = (b: { schedules?: { weekday: number; startTime: string; endTime: string }[] }) => {
  const s = b.schedules ?? []; if (!s.length) return "";
  const groups = new Map<string, number[]>();
  for (const x of s) { const k = `${fmtTime(x.startTime)} – ${fmtTime(x.endTime)}`; groups.set(k, [...(groups.get(k) ?? []), x.weekday]); }
  return [...groups].map(([time, days]) => `${days.sort().map((d) => DAYS[d]).join(", ")} · ${time}`).join(" | ");
};
export const classLength = (min?: number | null) => !min ? null : min % 60 === 0 ? `${min / 60} hour${min === 60 ? "" : "s"}` : min > 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} minutes`;
export const durationLabel = (weeks?: number | null) => !weeks ? null : weeks % 4 === 0 && weeks >= 8 ? `${weeks / 4} months (${weeks} weeks)` : `${weeks} week${weeks === 1 ? "" : "s"}`;
