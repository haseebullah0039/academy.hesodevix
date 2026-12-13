import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Building2, CalendarDays, Clock, Monitor } from "lucide-react";
import { durationLabel, modeFee, offersOnline, offersPhysical } from "@/lib/course-ui";

export interface CourseCardData {
  slug: string; title: string; subtitle?: string | null; thumbnailUrl?: string | null; level: string; mode: string;
  durationWeeks?: number | null; priceCents: number; onlinePriceCents?: number | null; physicalPriceCents?: number | null; currency: string; isFree: boolean;
  admissionsOpen?: boolean; openBatches?: number; category: { name: string };
}

export function CourseCard({ c }: { c: CourseCardData }) {
  const fees = [offersOnline(c) && { Icon: Monitor, label: "Online", v: modeFee(c, "ONLINE") }, offersPhysical(c) && { Icon: Building2, label: "Physical", v: modeFee(c, "PHYSICAL") }].filter(Boolean) as { Icon: any; label: string; v: string | null }[];
  return (
    <Link href={`/courses/${c.slug}`} className="card group flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-glow">
      <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-brand-violet via-brand-deep to-brand-purple">
        {c.thumbnailUrl
          ? <Image src={c.thumbnailUrl} alt={`${c.title} course`} fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover transition duration-500 group-hover:scale-105" loading="lazy" />
          : <div className="flex h-full items-end p-5"><span className="text-2xl font-bold leading-tight text-white/90">{c.title}</span></div>}
        <span className="absolute left-4 top-4 rounded-full bg-brand-orange px-3 py-1 text-xs font-semibold text-brand-violet">{c.category.name}</span>
        <span className={`absolute right-4 top-4 rounded-full px-3 py-1 text-xs font-semibold ${c.admissionsOpen === false ? "bg-white/90 text-amber-700" : "bg-emerald-500 text-white"}`}>{c.admissionsOpen === false ? "Admissions closed" : "Admissions open"}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-semibold leading-snug group-hover:text-brand-purple">{c.title}</h3>
        {c.subtitle && <p className="mt-2 line-clamp-2 text-sm text-brand-violet/65">{c.subtitle}</p>}
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-brand-violet/60">
          {durationLabel(c.durationWeeks) && <span className="inline-flex items-center gap-1"><Clock size={14} />{durationLabel(c.durationWeeks)}</span>}
          <span className="capitalize">{c.level.toLowerCase()}</span>
          {typeof c.openBatches === "number" && c.openBatches > 0 && <span className="inline-flex items-center gap-1"><CalendarDays size={14} />{c.openBatches} upcoming batch{c.openBatches === 1 ? "" : "es"}</span>}
        </div>
        <div className="mt-4 grid gap-2">{fees.map(({ Icon, label, v }) => (
          <div key={label} className="flex items-center justify-between rounded-xl bg-brand-violet/[.04] px-3 py-2 text-sm"><span className="inline-flex items-center gap-2 text-brand-violet/70"><Icon size={15} className="text-brand-purple" />{label}</span><b className="text-brand-purple">{v ?? "On request"}</b></div>))}</div>
        <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-brand-purple">View details <ArrowRight size={15} className="transition group-hover:translate-x-1" /></span>
      </div>
    </Link>
  );
}
