"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { formatPrice } from "@/lib/api";
import type { CourseCardData } from "@/components/CourseCard";

type Topic = { title: string; blurb: string };
const GROUPS: { key: string; label: string; img: string; alt: string; match: string[]; topics: Topic[] }[] = [
  { key: "web", label: "Web & Software", img: "/images/cat-code.webp", alt: "Laptop showing code on a clean desk",
    match: ["Web Development", "Frontend Development", "Backend Development", "Full-Stack Development", "WordPress Development", "Software Development", "Mobile Application Development", "Desktop Application Development", "Game Development"],
    topics: [
      { title: "Web Development", blurb: "HTML, CSS and JavaScript fundamentals through to building complete, responsive websites." },
      { title: "Full-Stack Development", blurb: "Build front end, back end and database together and ship real web applications." },
      { title: "WordPress Development", blurb: "Create and customise professional business websites without starting from scratch." },
      { title: "Mobile App Development", blurb: "Design and build apps for phones using modern cross-platform tools." }] },
  { key: "design", label: "Design & Creative", img: "/images/cat-design.webp", alt: "Colour swatches and interface sketches on a designer's desk",
    match: ["Graphic Designing", "UI/UX Designing", "Video Editing", "Motion Graphics"],
    topics: [
      { title: "Graphic Designing", blurb: "Logos, social posts and branding — design principles and professional software workflow." },
      { title: "UI/UX Designing", blurb: "Research, wireframe and design clean interfaces that people enjoy using." },
      { title: "Video Editing", blurb: "Cut, colour and finish videos for YouTube, ads and client projects." }] },
  { key: "marketing", label: "Marketing & Growth", img: "/images/cat-marketing.webp", alt: "Laptop displaying an analytics dashboard",
    match: ["Digital Marketing", "SEO", "On-Page SEO", "Off-Page SEO", "Technical SEO", "Social Media Marketing", "YouTube Automation", "Facebook Automation", "Freelancing"],
    topics: [
      { title: "Digital Marketing", blurb: "Plan and run online campaigns that bring real customers to a business." },
      { title: "SEO", blurb: "On-page, off-page and technical SEO to help websites rank on search engines." },
      { title: "Social Media Marketing", blurb: "Grow audiences and run content and ad campaigns across social platforms." },
      { title: "Freelancing", blurb: "Set up your profile, find clients and deliver projects as a freelancer." }] },
  { key: "essentials", label: "Computer Essentials", img: "/images/cat-essentials.webp", alt: "A student typing on a laptop",
    match: ["Basic Computer", "CIT", "Office Automation", "Microsoft Office"],
    topics: [
      { title: "Basic Computer", blurb: "Confident everyday computer use — files, typing, internet and email." },
      { title: "Microsoft Office", blurb: "Word, Excel and PowerPoint for study, office work and business." }] },
];

/** Expanding panels: hover/tap a category to open it. Real published courses link to their pages; others lead to admission. No invented fees or dates. */
export function FeaturedCourses({ courses }: { courses: CourseCardData[] }) {
  const [open, setOpen] = useState(0);
  return (
    <section aria-labelledby="featured-heading" className="section container-x">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Featured courses</p>
          <h2 id="featured-heading" className="display mt-4 max-w-2xl text-3xl leading-[1.08] sm:text-5xl">Practical courses for <em className="font-normal text-brand-purple">the skills employers want.</em></h2>
        </div>
        <p className="max-w-md text-brand-violet/70">Four learning paths taught hands-on in Chakdara. Fees, duration and batch timings are shared when you apply.</p>
      </div>

      <div className="mt-12 flex flex-col gap-3 lg:h-[560px] lg:flex-row">
        {GROUPS.map((g, gi) => {
          const on = open === gi;
          const real = courses.filter((c) => g.match.includes(c.category.name));
          const covered = new Set(real.map((c) => c.title.toLowerCase()));
          const items = [...real.map((c) => ({ t: c.title, href: `/courses/${c.slug}`, real: true })), ...g.topics.filter((t) => !covered.has(t.title.toLowerCase())).map((t) => ({ t: t.title, href: "/admissions/apply", real: false }))];
          return (
            <article key={g.key} onMouseEnter={() => setOpen(gi)} onFocus={() => setOpen(gi)}
              className={`relative isolate cursor-pointer overflow-hidden rounded-[2rem] bg-brand-ink text-white transition-all duration-500 ease-out lg:min-w-0 ${on ? "h-[26rem] lg:h-auto lg:flex-[3.2]" : "h-24 lg:h-auto lg:flex-1"}`}>
              <button className="absolute inset-0 z-10 lg:hidden" aria-expanded={on} aria-label={`${on ? "Collapse" : "Expand"} ${g.label}`} onClick={() => setOpen(gi)} />
              <Image src={g.img} alt={g.alt} fill sizes="(min-width:1024px) 45vw, 100vw" className={`-z-10 object-cover transition duration-700 ${on ? "scale-100" : "scale-110 opacity-60"}`} />
              <div aria-hidden className={`absolute inset-0 -z-10 bg-gradient-to-t transition-opacity duration-500 ${on ? "from-brand-ink via-brand-ink/60 to-brand-ink/10" : "from-brand-ink/90 to-brand-ink/50"}`} />

              {/* collapsed label (desktop: vertical) */}
              <div className={`absolute inset-0 flex items-center gap-4 px-6 transition-opacity duration-300 lg:flex-col lg:justify-end lg:px-0 lg:pb-8 ${on ? "pointer-events-none opacity-0" : "opacity-100 delay-200"}`}>
                <span className="display text-3xl text-brand-orange">0{gi + 1}</span>
                <h3 className="display text-xl lg:[writing-mode:vertical-rl] lg:rotate-180 lg:text-2xl">{g.label}</h3>
              </div>

              {/* expanded content */}
              <div className={`absolute inset-x-0 bottom-0 z-20 p-6 transition-all duration-500 sm:p-8 ${on ? "translate-y-0 opacity-100 delay-150" : "pointer-events-none translate-y-6 opacity-0"}`}>
                <span className="display text-5xl text-white/35">0{gi + 1}</span>
                <h3 className="display mt-1 text-3xl sm:text-4xl">{g.label}</h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-white/70">{g.topics[0].blurb}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {items.map((c) => (
                    <li key={c.t}><Link tabIndex={on ? 0 : -1} href={c.href} className={`inline-flex rounded-full border px-4 py-2 text-sm font-semibold transition ${c.real ? "border-brand-orange bg-brand-orange text-brand-ink" : "border-white/30 hover:bg-white hover:text-brand-ink"}`}>{c.t}</Link></li>))}
                </ul>
              </div>
            </article>);
        })}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
        <Link href="/courses" className="btn-primary">Browse all courses <ArrowRight size={16} /></Link>
        <Link href="/admissions/apply" className="btn-ghost">Apply for Admission</Link>
      </div>
    </section>
  );
}
