"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BadgeCheck, Building2, ClipboardCheck, MessagesSquare, Sparkles, TrendingUp } from "lucide-react";
import { WHY } from "@/lib/content";

const ICONS = [Sparkles, ClipboardCheck, Building2, MessagesSquare, TrendingUp, BadgeCheck];
const IMAGES = [
  ["/images/why-instructor.webp", "An instructor presenting to students in a modern workspace"],
  ["/images/courses-workspace.webp", "A learner working on a practical web project at a desk"],
  ["/images/classroom.webp", "A classroom with desks at HesoDevix Academy"],
  ["/images/about-class.webp", "Students taking notes while the instructor teaches"],
  ["/images/cta-collab.webp", "Students collaborating on a digital project"],
  ["/images/admission-group.webp", "A group of graduates celebrating together"],
];

/** Interactive "why choose us" — pick a reason on the left, see the detail on the right. */
export function WhyChoose() {
  const [i, setI] = useState(0);
  const Icon = ICONS[i];
  return (
    <section aria-labelledby="why-heading" className="bg-white py-20 sm:py-28">
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_.9fr] lg:items-end lg:gap-16">
          <div>
            <p className="eyebrow">Why choose HesoDevix Academy</p>
            <h2 id="why-heading" className="display mt-4 text-3xl leading-[1.08] sm:text-5xl">The practical IT institute for web development, design &amp; digital marketing <em className="font-normal text-brand-purple">in Chakdara.</em></h2>
          </div>
          <p className="max-w-xl text-lg leading-relaxed text-brand-violet/70">Where you learn IT skills shapes your career. At HesoDevix Academy you learn from a working developer, build real projects and graduate with proof of your skills — right here in Lower Dir, Khyber Pakhtunkhwa.</p>
        </div>

        {/* Mobile: swipeable snap cards */}
        <div className="-mx-5 mt-10 lg:hidden">
          <ul className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Reasons to choose HesoDevix Academy">
            {WHY.map(([t, d], n) => {
              const I = ICONS[n];
              return (
                <li key={t} className="w-[82%] shrink-0 snap-center overflow-hidden rounded-[1.75rem] bg-brand-ink text-white shadow-lift">
                  <div className="relative h-44">
                    <Image src={IMAGES[n][0]} alt={IMAGES[n][1]} fill sizes="82vw" className="object-cover" />
                    <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-ink via-brand-ink/20 to-transparent" />
                    <span className="display absolute right-4 top-3 text-4xl text-white/70">0{n + 1}</span>
                    <span className="absolute -bottom-5 left-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-orange text-brand-ink shadow-lift"><I size={20} /></span>
                  </div>
                  <div className="px-5 pb-6 pt-9">
                    <h3 className="display text-xl">{t}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-white/70">{d}</p>
                  </div>
                </li>);
            })}
          </ul>
          <p className="mt-1 flex items-center justify-center gap-2 text-xs font-medium text-brand-violet/50">Swipe to explore <ArrowRight size={13} /></p>
          <div className="mt-6 grid gap-3 px-5">
            <Link href="/admissions/apply" className="btn-primary w-full">Apply for Admission <ArrowRight size={16} /></Link>
            <Link href="/courses" className="btn-ghost w-full">View courses</Link>
          </div>
        </div>

        <div className="mt-14 hidden gap-6 lg:grid lg:grid-cols-[.9fr_1.1fr]">
          <ul role="tablist" aria-label="Reasons to choose HesoDevix Academy" className="grid gap-2">
            {WHY.map(([t], n) => {
              const on = n === i;
              const I = ICONS[n];
              return (
                <li key={t}>
                  <button role="tab" aria-selected={on} aria-controls="why-panel" onClick={() => setI(n)} onMouseEnter={() => setI(n)} onFocus={() => setI(n)}
                    className={`group flex w-full items-center gap-4 rounded-2xl border px-5 py-4 text-left transition duration-300 ${on ? "border-transparent bg-brand-ink text-white shadow-lift" : "border-brand-violet/10 bg-brand-ivory hover:border-brand-purple/40"}`}>
                    <span className={`display w-8 text-xl ${on ? "text-brand-orange" : "text-brand-violet/30"}`}>0{n + 1}</span>
                    <span className="flex-1 font-semibold">{t}</span>
                    <span className={`flex h-9 w-9 items-center justify-center rounded-full transition ${on ? "bg-brand-orange text-brand-ink" : "bg-brand-purple/10 text-brand-purple"}`}><I size={17} /></span>
                  </button>
                </li>);
            })}
          </ul>

          <div id="why-panel" role="tabpanel" aria-live="polite" className="relative min-h-[460px] overflow-hidden rounded-[2rem] bg-brand-ink text-white shadow-lift">
            <AnimatePresence mode="wait">
              <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="absolute inset-0">
                <Image src={IMAGES[i][0]} alt={IMAGES[i][1]} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-ink via-brand-ink/70 to-brand-ink/10" />
              </motion.div>
            </AnimatePresence>
            <div className="relative flex h-full min-h-[460px] flex-col justify-end p-7 sm:p-9">
              <AnimatePresence mode="wait">
                <motion.div key={i} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-orange text-brand-ink"><Icon size={22} /></span>
                  <h3 className="display mt-5 text-2xl sm:text-3xl">{WHY[i][0]}</h3>
                  <p className="mt-3 max-w-lg leading-relaxed text-white/75">{WHY[i][1]}</p>
                </motion.div>
              </AnimatePresence>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/admissions/apply" className="btn-primary">Apply for Admission <ArrowRight size={16} /></Link>
                <Link href="/courses" className="btn-ghost-dark">View courses</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
