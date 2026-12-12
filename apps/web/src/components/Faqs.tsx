"use client";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

export function Faqs({ items }: { items: { question: string; answer: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="divide-y divide-brand-violet/10 rounded-2xl border border-brand-violet/10 bg-white">
      {items.map((f, i) => (
        <div key={f.question}>
          <button className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-semibold" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
            {f.question}<ChevronDown className={`shrink-0 transition ${open === i ? "rotate-180 text-brand-purple" : ""}`} size={18} />
          </button>
          <AnimatePresence initial={false}>
            {open === i && (<motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <p className="px-6 pb-5 text-brand-violet/70">{f.answer}</p></motion.div>)}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}
