"use client";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { CATEGORY_GROUPS } from "@/lib/content";

type Cat = { slug: string; name: string; _count: { courses: number } };
const DOT = ["bg-brand-purple", "bg-brand-ink", "bg-brand-orange", "bg-brand-violet"];

/** Two counter-moving rails of every subject we teach. Links filter /courses; counts come from the database. Pauses on hover; static for reduced-motion users. */
export function CourseCategories({ cats }: { cats: Cat[] }) {
  const calm = useReducedMotion();
  const byName = new Map(cats.map((c) => [c.name, c]));
  const all = CATEGORY_GROUPS.flatMap((g, gi) => g.items.map((name) => ({ name, gi })));
  const rows = [all.filter((_, i) => i % 2 === 0), all.filter((_, i) => i % 2 === 1)];

  const Pill = ({ name, gi, hidden }: { name: string; gi: number; hidden?: boolean }) => {
    const c = byName.get(name);
    return (
      <Link href={c ? `/courses?category=${c.slug}` : `/courses?q=${encodeURIComponent(name)}`} tabIndex={hidden ? -1 : 0} aria-hidden={hidden}
        className="group inline-flex shrink-0 items-center gap-3 rounded-full border border-brand-violet/15 bg-white px-6 py-3.5 text-base font-semibold shadow-card transition hover:-translate-y-0.5 hover:border-brand-purple hover:text-brand-purple sm:text-lg">
        <span className={`h-2.5 w-2.5 rounded-full ${DOT[gi]}`} />{name}
        {c && c._count.courses > 0 && <span className="rounded-full bg-brand-orange/30 px-2 py-0.5 text-xs font-bold text-brand-ink">{c._count.courses}</span>}
      </Link>);
  };

  return (
    <section aria-labelledby="cats-heading" className="overflow-hidden bg-brand-ivory py-20 sm:py-28">
      <div className="container-x text-center">
        <p className="eyebrow justify-center">Course categories</p>
        <h2 id="cats-heading" className="display mx-auto mt-4 max-w-3xl text-3xl leading-[1.08] sm:text-5xl">Find your field, <em className="font-normal text-brand-purple">then your course.</em></h2>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-brand-violet/70">Design, development, marketing and computer basics — every subject we teach at HesoDevix Academy in one place.</p>
        <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-medium text-brand-violet/70">
          {CATEGORY_GROUPS.map((g, i) => (<li key={g.title} className="flex items-center gap-2"><span className={`h-2.5 w-2.5 rounded-full ${DOT[i]}`} />{g.title}</li>))}
        </ul>
      </div>

      <div className="mt-12 space-y-4 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
        {rows.map((row, r) => (
          <div key={r} className="group/rail flex w-full overflow-hidden">
            <motion.div className="flex shrink-0 gap-4 pr-4 [animation-play-state:running] hover:[animation-play-state:paused]"
              animate={calm ? undefined : { x: r === 0 ? ["0%", "-50%"] : ["-50%", "0%"] }} transition={{ duration: 45, ease: "linear", repeat: Infinity }}>
              {[...row, ...row].map((p, n) => (<Pill key={`${p.name}-${n}`} name={p.name} gi={p.gi} hidden={n >= row.length} />))}
            </motion.div>
          </div>))}
      </div>

      <div className="container-x mt-12 text-center"><Link href="/courses" className="btn-primary">Browse all courses <ArrowRight size={16} /></Link></div>
    </section>
  );
}
