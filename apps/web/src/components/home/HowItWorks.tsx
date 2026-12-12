"use client";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BadgeCheck, BookOpen, Building2, Hammer, MessagesSquare, Video } from "lucide-react";

const STEPS = [
  { Icon: BookOpen, t: "Learn the concept", d: "Short, focused lessons and notes explain each idea clearly, whether you attend in the classroom or online." },
  { Icon: Hammer, t: "Build real projects", d: "Practical assignments and mini-projects replace memorisation, so you finish with a portfolio of real work." },
  { Icon: MessagesSquare, t: "Get direct feedback", d: "Your instructor reviews your work and answers questions live in class, in the online classroom or in chat." },
  { Icon: BadgeCheck, t: "Earn a verified certificate", d: "Complete the course and receive a certificate with a unique ID and QR code that employers can verify online." },
];

const FORMATS = [
  { Icon: Building2, t: "Physical classes in Chakdara", d: "Learn in person at our academy in Chakdara, Lower Dir, with fixed batch timings, a proper classroom and your instructor beside you." },
  { Icon: Video, t: "Live online classes", d: "Join the same practical course from home in a live online classroom with video, audio and screen sharing — no travel needed." },
];

/** Horizontal learning-method timeline + the two class formats. Steps reveal left→right; mobile swipes sideways. */
export function HowItWorks() {
  const calm = useReducedMotion();
  return (
    <section aria-labelledby="how-heading" className="relative overflow-hidden bg-white py-20 sm:py-28">
      <div aria-hidden className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-brand-purple/10 blur-3xl" />
      <div aria-hidden className="absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-brand-orange/15 blur-3xl" />
      <div className="container-x relative">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow justify-center">How it works</p>
          <h2 id="how-heading" className="display mt-4 text-3xl leading-[1.08] sm:text-5xl">How our IT courses work: <em className="font-normal text-brand-purple">learn, build, get certified.</em></h2>
          <p className="mt-5 text-lg leading-relaxed text-brand-violet/70">Every HesoDevix Academy course follows the same practical, project-based method. Choose physical classes in Chakdara or live online classes — the learning path is the same.</p>
        </div>

        {/* horizontal timeline */}
        <div className="-mx-5 mt-14 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:mx-0 sm:px-0 lg:overflow-visible [&::-webkit-scrollbar]:hidden">
          <ol className="relative flex snap-x snap-mandatory gap-4 lg:grid lg:grid-cols-4 lg:gap-6">
            <motion.span aria-hidden initial={calm ? false : { scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true, margin: "-20% 0px" }} transition={{ duration: 1.4, ease: "easeOut" }}
              className="absolute left-[12.5%] right-[12.5%] top-7 hidden h-0.5 origin-left rounded-full bg-gradient-to-r from-brand-purple via-brand-orange to-brand-purple lg:block" />
            {STEPS.map(({ Icon, t, d }, i) => (
              <motion.li key={t} initial={calm ? false : { opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10% 0px" }} transition={{ duration: 0.55, delay: i * 0.14, ease: [0.22, 1, 0.36, 1] }}
                className="relative flex w-[78%] shrink-0 snap-start flex-col sm:w-[45%] lg:w-auto">
                <div className="relative z-10 mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-ink text-brand-orange ring-8 ring-white "><Icon size={22} /></div>
                <article className="mt-5 flex-1 rounded-[1.5rem] border border-brand-violet/10 bg-brand-ivory p-6 text-center transition duration-300 hover:-translate-y-1 hover:shadow-lift">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-purple">Step 0{i + 1}</p>
                  <h3 className="mt-2 text-lg font-semibold">{t}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-brand-violet/65">{d}</p>
                </article>
              </motion.li>))}
          </ol>
        </div>

        {/* class formats */}
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {FORMATS.map(({ Icon, t, d }, i) => (
            <motion.div key={t} initial={calm ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10% 0px" }} transition={{ duration: 0.55, delay: i * 0.1 }}
              className={`flex items-start gap-5 rounded-[1.75rem] p-7 ${i === 0 ? "bg-brand-ink text-white" : "bg-brand-orange text-brand-ink"}`}>
              <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${i === 0 ? "bg-brand-orange text-brand-ink" : "bg-brand-ink text-brand-orange"}`}><Icon size={26} /></span>
              <div><h3 className="display text-2xl">{t}</h3><p className={`mt-2 leading-relaxed ${i === 0 ? "text-white/70" : "text-brand-ink/75"}`}>{d}</p></div>
            </motion.div>))}
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link href="/admissions/apply" className="btn-primary">Apply for Admission <ArrowRight size={16} /></Link>
          <Link href="/courses" className="btn-ghost">Explore courses</Link>
        </div>
      </div>
    </section>
  );
}
