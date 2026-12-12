"use client";
import { useState, type ReactNode } from "react";
import { ApiError } from "@/lib/api";

export function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (<div><label className="label">{label}</label>{children}{error && <p className="mt-1 text-xs text-red-600">{error}</p>}</div>);
}
export function Alert({ kind = "error", children }: { kind?: "error" | "ok"; children: ReactNode }) {
  return (<div role="alert" className={`rounded-xl px-4 py-3 text-sm ${kind === "error" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}`}>{children}</div>);
}

/** Wraps an async submit with pending/error state and field-level server validation errors. */
export function useSubmit<T>(fn: (v: T) => Promise<unknown>) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string[]>>({});
  const run = async (v: T) => {
    setPending(true); setError(""); setFields({});
    try { await fn(v); return true; }
    catch (e) { if (e instanceof ApiError) { setError(e.message); setFields(e.details ?? {}); } else setError("Network error. Please try again."); return false; }
    finally { setPending(false); }
  };
  return { run, pending, error, fields, setError };
}
export const fd = (e: React.FormEvent<HTMLFormElement>) => Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
