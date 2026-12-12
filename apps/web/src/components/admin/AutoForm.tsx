"use client";
import { useState } from "react";
import { Alert, Field, useSubmit } from "@/components/ui/Form";

export interface F { name: string; label: string; type?: "text" | "textarea" | "number" | "cents" | "checkbox" | "select" | "datetime" | "lines" | "email" | "password" | "date" | "time"; options?: [string, string][]; required?: boolean; def?: any; hint?: string }

/** Builds a typed JSON payload from declarative field definitions, then submits it. */
export function AutoForm({ fields, submit, cta = "Save", onDone, reset = true }: { fields: F[]; submit: (v: any) => Promise<unknown>; cta?: string; onDone?: () => void; reset?: boolean }) {
  const [ok, setOk] = useState(false); const [key, setKey] = useState(0);
  const s = useSubmit(async (el: HTMLFormElement) => {
    const f = new FormData(el); const body: any = {};
    for (const fl of fields) {
      const raw = f.get(fl.name);
      if (fl.type === "checkbox") { body[fl.name] = raw === "on"; continue; }
      if (raw === null || raw === "") continue;
      const v = String(raw);
      body[fl.name] = fl.type === "number" ? Number(v) : fl.type === "cents" ? Math.round(Number(v) * 100) : fl.type === "datetime" ? new Date(v).toISOString()
        : fl.type === "lines" ? v.split("\n").map((x) => x.trim()).filter(Boolean) : v;
    }
    await submit(body); setOk(true); if (reset) setKey((k) => k + 1); onDone?.();
  });
  return (
    <form key={key} className="space-y-4" onSubmit={(e) => { e.preventDefault(); setOk(false); s.run(e.currentTarget); }}>
      {s.error && <Alert>{s.error}{Object.values(s.fields).flat().length > 0 && `: ${Object.entries(s.fields).map(([k, v]) => `${k} ${v[0]}`).join("; ")}`}</Alert>}
      {ok && <Alert kind="ok">Saved</Alert>}
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => (<div key={f.name} className={f.type === "textarea" || f.type === "lines" ? "sm:col-span-2" : ""}>
          {f.type === "checkbox" ? (<label className="flex items-center gap-2 pt-7 text-sm font-medium"><input type="checkbox" name={f.name} defaultChecked={!!f.def} />{f.label}</label>) : (
            <Field label={f.label + (f.required ? " *" : "")}>
              {f.type === "textarea" || f.type === "lines" ? <textarea name={f.name} rows={f.type === "lines" ? 3 : 4} required={f.required} defaultValue={Array.isArray(f.def) ? f.def.join("\n") : f.def} className="input" />
                : f.type === "select" ? <select name={f.name} required={f.required} defaultValue={f.def} className="input">{!f.required && <option value="">—</option>}{f.options!.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                : <input name={f.name} type={f.type === "cents" ? "number" : f.type === "datetime" ? "datetime-local" : f.type ?? "text"} step={f.type === "cents" ? "0.01" : undefined} min={f.type === "number" || f.type === "cents" ? 0 : undefined} required={f.required} defaultValue={f.def} className="input" />}
              {f.hint && <p className="mt-1 text-xs text-brand-violet/50">{f.hint}</p>}</Field>)}</div>))}
      </div>
      <button className="btn-purple" disabled={s.pending}>{s.pending ? "Saving…" : cta}</button>
    </form>);
}
