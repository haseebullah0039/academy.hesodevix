"use client";
import { useState } from "react";
import { ChevronDown, Clock, FileText, Lock, PlayCircle, Target } from "lucide-react";

type Lesson = { id: string; title: string; type: string; durationSec?: number | null; isPreview: boolean };
type Mod = { id: string; title: string; description?: string | null; durationText?: string | null; outcomes?: string[] | null; lessons: Lesson[] };

export function Curriculum({ modules }: { modules: Mod[] }) {
  const [open, setOpen] = useState<string | null>(modules[0]?.id ?? null);
  return (
    <ol className="space-y-3">
      {modules.map((m, i) => {
        const on = open === m.id;
        return (
          <li key={m.id} className={`overflow-hidden rounded-2xl border transition-colors ${on ? "border-brand-purple/40 bg-white shadow-card" : "border-brand-violet/10 bg-white"}`}>
            <button className="flex w-full items-center gap-4 px-5 py-4 text-left sm:px-6" aria-expanded={on} onClick={() => setOpen(on ? null : m.id)}>
              <span className="font-display w-24 shrink-0 whitespace-nowrap text-sm font-semibold uppercase tracking-wider text-brand-purple">Module {String(i + 1).padStart(2, "0")}</span>
              <span className="flex-1"><span className="block text-base font-semibold sm:text-lg">{m.title}</span>
                <span className="mt-0.5 flex flex-wrap gap-x-4 text-xs text-brand-violet/55">
                  <span>{m.lessons.length} topic{m.lessons.length === 1 ? "" : "s"}</span>
                  {m.durationText && <span className="inline-flex items-center gap-1"><Clock size={12} />{m.durationText}</span>}</span></span>
              <ChevronDown size={18} className={`shrink-0 transition ${on ? "rotate-180 text-brand-purple" : ""}`} />
            </button>
            {on && (
              <div className="border-t border-brand-violet/10 px-5 pb-5 pt-4 sm:px-6">
                {m.description && <p className="leading-relaxed text-brand-violet/70">{m.description}</p>}
                {m.lessons.length > 0 && <ul className="mt-4 divide-y divide-brand-violet/10 rounded-xl bg-brand-violet/[.03]">
                  {m.lessons.map((l) => (
                    <li key={l.id} className="flex items-center gap-3 px-4 py-3 text-sm">
                      {l.type === "VIDEO" ? <PlayCircle size={16} className="shrink-0 text-brand-purple" /> : <FileText size={16} className="shrink-0 text-brand-purple" />}
                      <span className="flex-1">{l.title}</span>
                      {l.durationSec ? <span className="text-xs text-brand-violet/50">{Math.max(1, Math.round(l.durationSec / 60))} min</span> : null}
                      {l.isPreview ? <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">Preview</span> : <Lock size={13} className="text-brand-violet/30" aria-label="Enrolled students only" />}
                    </li>))}</ul>}
                {m.outcomes && m.outcomes.length > 0 && <div className="mt-4"><p className="flex items-center gap-2 text-sm font-semibold"><Target size={15} className="text-brand-orange" />Module outcomes</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-brand-violet/70">{m.outcomes.map((o) => <li key={o}>{o}</li>)}</ul></div>}
              </div>)}
          </li>);
      })}
    </ol>
  );
}
