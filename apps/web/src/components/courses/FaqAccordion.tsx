"use client";
import { useState } from "react";
import { Plus } from "lucide-react";

export function FaqAccordion({ items }: { items: { question: string; answer: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="space-y-3">{items.map((f, i) => (
      <div key={f.question} className={`rounded-2xl border bg-white transition-colors ${open === i ? "border-brand-purple/40" : "border-brand-violet/10"}`}>
        <button className="flex w-full items-center gap-4 px-5 py-4 text-left font-semibold" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
          <span className="flex-1">{f.question}</span><Plus size={18} className={`shrink-0 transition ${open === i ? "rotate-45 text-brand-purple" : ""}`} /></button>
        {open === i && <p className="px-5 pb-5 leading-relaxed text-brand-violet/70">{f.answer}</p>}
      </div>))}</div>
  );
}
