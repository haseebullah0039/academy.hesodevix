"use client";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CreditCard, GraduationCap, KeyRound, MessageCircle, UserPlus } from "lucide-react";
import { ADMISSION_STEPS } from "@/lib/content";

const ICONS = [UserPlus, MessageCircle, CreditCard, KeyRound, GraduationCap];

/** Admission & enrollment — clickable progress stepper with one large step card. Public application; login is only for admitted students. */
export function AdmissionProcess() {
  const [i, setI] = useState(0);
  const last = ADMISSION_STEPS.length - 1;
  const [t, d] = ADMISSION_STEPS[i];
  const Icon = ICONS[i];

  return (
    <section id="admission" aria-labelledby="admission-heading" className="bg-white py-20 sm:py-28">
      <div className="container-x">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow justify-center">Admission &amp; enrollment</p>
          <h2 id="admission-heading" className="display mt-4 text-3xl leading-[1.08] sm:text-5xl">How to get admission at <em className="font-normal text-brand-purple">HesoDevix Academy.</em></h2>
          <p className="mt-5 text-lg leading-relaxed text-brand-violet/70">Joining our IT courses in Chakdara, Lower Dir takes five simple steps. Apply online for physical or live online classes — all you need is your name, a phone or WhatsApp number and the course you want.</p>
        </div>

        {/* stepper */}
        <ol className="relative mx-auto mt-14 flex max-w-3xl items-center justify-between" aria-label="Admission steps">
          <span aria-hidden className="absolute left-5 right-5 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-brand-violet/10" />
          <motion.span aria-hidden className="absolute left-5 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-gradient-to-r from-brand-purple to-brand-orange" animate={{ width: `calc(${(i / last) * 100}% - ${(i / last) * 2.5}rem)` }} transition={{ duration: 0.4, ease: "easeOut" }} />
          {ADMISSION_STEPS.map(([name], n) => (
            <li key={name} className="relative z-10">
              <button onClick={() => setI(n)} aria-current={n === i ? "step" : undefined} aria-label={`Step ${n + 1}: ${name}`}
                className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold transition duration-300 sm:h-11 sm:w-11 ${n === i ? "scale-125 bg-brand-orange text-brand-ink shadow-lift" : n < i ? "bg-brand-purple text-white" : "bg-white text-brand-violet/50 ring-2 ring-brand-violet/15 hover:ring-brand-purple"}`}>{n + 1}</button>
            </li>))}
        </ol>

        {/* active step */}
        <div className="mx-auto mt-10 max-w-3xl" aria-live="polite">
          <div className="relative overflow-hidden rounded-[2rem] bg-brand-ink p-7 text-white shadow-lift sm:p-10">
            <div aria-hidden className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-purple/40 blur-3xl" />
            <span aria-hidden className="display absolute -bottom-6 right-4 select-none text-[9rem] leading-none text-white/[0.06]">0{i + 1}</span>
            <AnimatePresence mode="wait">
              <motion.div key={i} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }} className="relative">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-orange text-brand-ink"><Icon size={26} /></span>
                <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-brand-orange">Step {i + 1} of {ADMISSION_STEPS.length}</p>
                <h3 className="display mt-2 text-2xl sm:text-4xl">{t}</h3>
                <p className="mt-3 max-w-xl text-lg leading-relaxed text-white/70">{d}</p>
              </motion.div>
            </AnimatePresence>
            <div className="relative mt-8 flex flex-wrap items-center gap-3">
              <button onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0} className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 transition hover:bg-white hover:text-brand-ink disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-white" aria-label="Previous step"><ArrowLeft size={18} /></button>
              {i < last ? <button onClick={() => setI(i + 1)} className="btn-primary">Next step <ArrowRight size={16} /></button>
                : <Link href="/admissions/apply" className="btn-primary">Apply for Admission <ArrowRight size={16} /></Link>}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center gap-3 text-center">
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/admissions/apply" className="btn-primary">Apply for Admission <ArrowRight size={16} /></Link>
            <Link href="/contact" className="btn-ghost">Ask a question</Link>
          </div>
          <p className="text-sm text-brand-violet/55">No account needed to apply. Login is only for admitted students.</p>
        </div>
      </div>
    </section>
  );
}
