"use client";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { get } from "@/lib/api";
import { Empty, Spinner } from "@/components/ui/Spinner";

export function PageTitle({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (<div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>{sub && <p className="mt-1 text-sm text-brand-violet/60">{sub}</p>}</div>{action}</div>);
}
export const Panel = ({ children, className = "" }: { children: ReactNode; className?: string }) => <div className={`card p-5 ${className}`}>{children}</div>;

const tone: Record<string, string> = { ACTIVE: "bg-emerald-100 text-emerald-700", NEW: "bg-sky-100 text-sky-700", CONTACTED: "bg-amber-100 text-amber-700", ISSUED: "bg-emerald-100 text-emerald-700", REVOKED: "bg-red-100 text-red-700", PUBLISHED: "bg-emerald-100 text-emerald-700", VERIFIED: "bg-emerald-100 text-emerald-700", COMPLETED: "bg-emerald-100 text-emerald-700", PRESENT: "bg-emerald-100 text-emerald-700", GRADED: "bg-emerald-100 text-emerald-700", LIVE: "bg-red-100 text-red-700",
  APPLIED: "bg-amber-100 text-amber-700", PENDING: "bg-amber-100 text-amber-700", DRAFT: "bg-amber-100 text-amber-700", SCHEDULED: "bg-sky-100 text-sky-700", APPROVED: "bg-sky-100 text-sky-700", LATE: "bg-amber-100 text-amber-700",
  REJECTED: "bg-red-100 text-red-700", CANCELLED: "bg-gray-200 text-gray-700", ARCHIVED: "bg-gray-200 text-gray-700", SUSPENDED: "bg-red-100 text-red-700", ABSENT: "bg-red-100 text-red-700", REFUNDED: "bg-gray-200 text-gray-700", REFUND_REQUESTED: "bg-amber-100 text-amber-700", ENDED: "bg-gray-200 text-gray-700" };
export const Badge = ({ v }: { v: string }) => <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${tone[v] ?? "bg-brand-violet/10 text-brand-violet"}`}>{v.replace("_", " ")}</span>;

/** Loads a list from the API with loading / error / empty states and a reload handle. */
export function useLoad<T = any>(path: string | null) {
  const [data, setData] = useState<T | null>(null); const [error, setError] = useState(""); const [tick, setTick] = useState(0);
  useEffect(() => { if (!path) return; let live = true; setError("");
    get<T>(path).then((d) => live && setData(d)).catch((e) => live && setError(e.message)); return () => { live = false; }; }, [path, tick]);
  return { data, error, reload: useCallback(() => setTick((t) => t + 1), []), loading: !data && !error };
}

export function Table<T extends Record<string, any>>({ rows, cols, empty = "Nothing here yet" }: { rows: T[] | undefined; cols: { h: string; c: (r: T) => ReactNode; cls?: string }[]; empty?: string }) {
  if (!rows) return <Spinner />;
  if (!rows.length) return <Empty title={empty} />;
  return (<div className="card overflow-x-auto"><table className="w-full min-w-[640px] text-left text-sm"><thead><tr className="border-b border-brand-violet/10 text-xs uppercase tracking-wider text-brand-violet/50">{cols.map((c) => <th key={c.h} className="px-4 py-3 font-semibold">{c.h}</th>)}</tr></thead>
    <tbody className="divide-y divide-brand-violet/5">{rows.map((r, i) => (<tr key={r.id ?? i} className="hover:bg-brand-violet/[0.02]">{cols.map((c) => <td key={c.h} className={`px-4 py-3 align-middle ${c.cls ?? ""}`}>{c.c(r)}</td>)}</tr>))}</tbody></table></div>);
}
export const money = (cents: number, cur = "PKR") => `${cur} ${(cents / 100).toLocaleString("en-PK")}`;
export const dt = (d: string | Date) => new Date(d).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
