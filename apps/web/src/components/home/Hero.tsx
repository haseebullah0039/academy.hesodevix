"use client";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BadgeCheck, Building2, Video } from "lucide-react";

const FEATURES = [[Video, "Live online classes"], [Building2, "Physical batches"], [BadgeCheck, "Verified certificates"]] as const;

export function Hero() {
  const calm = useReducedMotion();
  const rise = (d: number) => ({ initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { delay: d, duration: 0.8, ease: [0.22, 1, 0.36, 1] as const } });
  return (
    <section className="relative isolate overflow-hidden bg-brand-ink text-white">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_85%_20%,rgba(125,64,216,.38),transparent_60%),radial-gradient(40%_50%_at_0%_100%,rgba(250,176,20,.12),transparent_70%)]" />
      <div aria-hidden className="absolute inset-0 -z-10 opacity-[0.06] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:26px_26px]" />
      <div className="container-x grid items-center gap-12 pb-20 pt-28 sm:pt-32 lg:min-h-[720px] lg:grid-cols-[1.1fr_.9fr] lg:gap-16 lg:pb-24">
        <div>
          <motion.p {...rise(0)} className="eyebrow !text-brand-orange">HesoDevix Academy · Online &amp; physical batches</motion.p>
          <motion.h1 {...rise(0.08)} className="display mt-6 text-[2.6rem] leading-[1.05] sm:text-6xl xl:text-[4.2rem]">
            Learn web development, design &amp; digital marketing <em className="font-normal text-brand-orange">the practical way.</em>
          </motion.h1>
          <motion.p {...rise(0.16)} className="mt-6 max-w-xl text-lg leading-relaxed text-white/70">
            HesoDevix Academy offers hands-on, project-based IT courses in Pakistan — taught live online or in the classroom by Haseebullah, a working software developer. Build a real portfolio and finish with a verifiable certificate.
          </motion.p>
          <motion.div {...rise(0.24)} className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link href="/courses" className="btn-primary !px-8 !py-4">Explore Courses <ArrowRight size={16} /></Link>
            <Link href="/admissions/apply" className="group inline-flex items-center gap-2 text-sm font-semibold text-white/90 underline decoration-brand-orange decoration-2 underline-offset-8 transition hover:text-white">
              Apply for Admission <ArrowRight size={15} className="transition group-hover:translate-x-1" />
            </Link>
          </motion.div>
          <motion.p {...rise(0.32)} className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-white/60">
            {FEATURES.map(([Icon, t], n) => (<span key={t} className="flex items-center gap-2">{n > 0 && <span aria-hidden className="mr-1 h-1 w-1 rounded-full bg-white/30" />}<Icon size={15} className="text-brand-orange" />{t}</span>))}
          </motion.p>
        </div>

        <motion.div {...rise(0.2)} className="relative mx-auto w-full max-w-[480px] lg:max-w-none">
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[2rem] shadow-lift ring-1 ring-white/15">
            <Image src="/images/hero-students.webp" alt="Students collaborating around a laptop in a bright learning space" fill priority sizes="(min-width:1024px) 40vw, 90vw" className="object-cover" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-ink/50 via-transparent to-transparent" />
          </div>
          <motion.div animate={calm ? undefined : { y: [0, -8, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -left-3 bottom-12 flex items-center gap-3 rounded-2xl bg-white px-5 py-4 text-brand-ink shadow-lift sm:-left-8">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-purple/10 text-brand-purple"><Video size={20} /></span>
            <span className="text-sm leading-tight"><b className="block">Live classroom</b><span className="text-brand-violet/60">Video, audio &amp; screen share</span></span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
