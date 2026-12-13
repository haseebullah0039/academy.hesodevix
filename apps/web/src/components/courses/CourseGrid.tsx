"use client";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Building2, Clock, MessageCircle, Monitor, Search } from "lucide-react";
import { whatsappUrl } from "@/lib/brand";

export type GridItem = {
  key: string; title: string; blurb: string; groupKey: string; groupLabel: string; img: string; imgPos: number; href: string; live: boolean;
  duration?: string | null; online?: string | null; physical?: string | null; offersOnline?: boolean; offersPhysical?: boolean; openBatches?: number; closed?: boolean;
};

/** One clean grid with every course as a card. Filter by skill area or search; live courses link to their own page. */
const ACCENT: Record<string, string> = { web: "#7D40D8", design: "#E8478B", marketing: "#FAB014", essentials: "#22C08A" };
const accent = (k: string) => ACCENT[k] ?? "#7D40D8";

/** One stylish grid with every course as a card. Filter by skill area or search; live courses link to their own page. */
export function CourseGrid({ items, groups }: { items: GridItem[]; groups: { key: string; label: string }[] }) {
  const [group, setGroup] = useState("all"); const [q, setQ] = useState("");
  const shown = useMemo(() => items.filter((i) => (group === "all" || i.groupKey === group) && (!q.trim() || `${i.title} ${i.blurb}`.toLowerCase().includes(q.trim().toLowerCase()))), [items, group, q]);
  const chip = (k: string, label: string, n: number, color?: string) => (
    <button key={k} onClick={() => setGroup(k)} aria-pressed={group === k}
      className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold backdrop-blur transition ${group === k ? "border-transparent bg-white text-brand-ink shadow-lg" : "border-white/15 bg-white/[.06] text-white/75 hover:border-white/40 hover:text-white"}`}>
      {color && <span className="h-2 w-2 rounded-full" style={{ background: color }} />}{label} <span className="opacity-50">{n}</span></button>);
  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">{chip("all", "All courses", items.length)}{groups.map((g) => chip(g.key, g.label, items.filter((i) => i.groupKey === g.key).length, accent(g.key)))}</div>
        <div className="relative lg:w-72"><Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/45" />
          <input className="w-full rounded-full border border-white/15 bg-white/[.06] py-3 pl-11 pr-4 text-sm text-white outline-none backdrop-blur placeholder:text-white/40 focus:border-brand-orange" placeholder="Search courses" aria-label="Search courses" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      </div>
      {shown.length === 0 ? <p className="mt-10 rounded-2xl border border-dashed border-white/20 p-10 text-center text-white/60">No course matches your search.</p> : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((c, n) => { const a = accent(c.groupKey); return (
            <article key={c.key} style={{ ["--a" as string]: a }} className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[.04] backdrop-blur transition duration-300 hover:-translate-y-1.5 hover:border-[var(--a)] hover:shadow-[0_20px_60px_-15px_var(--a)]">
              <Link href={c.href} className="relative block aspect-[4/3] overflow-hidden">
                <Image src={c.img} alt={`${c.title} course at HesoDevix Academy`} fill sizes="(min-width:1280px) 22vw, (min-width:1024px) 30vw, (min-width:640px) 45vw, 100vw" className="object-cover transition duration-700 group-hover:scale-110" style={{ objectPosition: `${c.imgPos}% 50%` }} />
                <div aria-hidden className="absolute inset-0 mix-blend-multiply" style={{ background: `linear-gradient(135deg, ${a}cc, transparent 70%)` }} />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-ink via-brand-ink/20 to-transparent" />
                <span aria-hidden className="absolute bottom-1 right-4 font-display text-6xl font-semibold leading-none text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,.55)]">{String(n + 1).padStart(2, "0")}</span>
                <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-brand-ink">{c.groupLabel}</span>
                {c.live && <span className={`absolute right-3 top-3 rounded-full px-3 py-1 text-[11px] font-semibold ${c.closed ? "bg-white/90 text-amber-700" : "bg-emerald-500 text-white"}`}>{c.closed ? "Admissions closed" : "Admissions open"}</span>}
              </Link>
              <div className="flex flex-1 flex-col p-5">
                <span aria-hidden className="mb-3 h-1 w-10 rounded-full transition-all duration-300 group-hover:w-20" style={{ background: a }} />
                <h3 className="text-lg font-bold leading-snug text-white"><Link href={c.href}>{c.title}</Link></h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-white/60">{c.blurb}</p>
                {c.live && (<div className="mt-3 space-y-1.5 text-xs">
                  {c.duration && <p className="flex items-center gap-1.5 text-white/60"><Clock size={13} />{c.duration}{c.openBatches ? ` · ${c.openBatches} upcoming batch${c.openBatches === 1 ? "" : "es"}` : ""}</p>}
                  {c.offersOnline && <p className="flex justify-between rounded-lg bg-white/[.07] px-2.5 py-1.5"><span className="flex items-center gap-1.5 text-white/65"><Monitor size={13} />Online</span><b className="text-brand-orange">{c.online ?? "On request"}</b></p>}
                  {c.offersPhysical && <p className="flex justify-between rounded-lg bg-white/[.07] px-2.5 py-1.5"><span className="flex items-center gap-1.5 text-white/65"><Building2 size={13} />Physical</span><b className="text-brand-orange">{c.physical ?? "On request"}</b></p>}</div>)}
                <div className="mt-5 flex gap-2">
                  <Link href={c.href} className="btn-primary flex-1 !px-4 !py-2.5 text-sm">{c.live ? "View details" : "Apply now"} <ArrowUpRight size={15} /></Link>
                  <a href={whatsappUrl(`Assalam o Alaikum! I want to know about the ${c.title} course at HesoDevix Academy.`)} target="_blank" rel="noopener noreferrer" aria-label={`Ask about ${c.title} on WhatsApp`}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 text-[#25D366] transition hover:bg-[#25D366] hover:text-white"><MessageCircle size={18} /></a>
                </div>
              </div>
            </article>); })}
        </div>)}
    </div>
  );
}
