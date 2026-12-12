import Link from "next/link";
import Image from "next/image";
import { Clock, Monitor, Building2, Layers } from "lucide-react";
import { formatPrice } from "@/lib/api";

export interface CourseCardData {
  slug: string; title: string; subtitle?: string | null; thumbnailUrl?: string | null; level: string; mode: string;
  durationWeeks?: number | null; priceCents: number; currency: string; isFree: boolean; category: { name: string };
}
const modeIcon = { ONLINE: Monitor, PHYSICAL: Building2, HYBRID: Layers } as const;

export function CourseCard({ c }: { c: CourseCardData }) {
  const Icon = modeIcon[c.mode as keyof typeof modeIcon] ?? Layers;
  return (
    <Link href={`/courses/${c.slug}`} className="card group flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-glow">
      <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-brand-violet via-brand-deep to-brand-purple">
        {c.thumbnailUrl
          ? <Image src={c.thumbnailUrl} alt="" fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover transition duration-500 group-hover:scale-105" loading="lazy" />
          : <div className="flex h-full items-end p-5"><span className="text-2xl font-bold leading-tight text-white/90">{c.title}</span></div>}
        <span className="absolute left-4 top-4 rounded-full bg-brand-orange px-3 py-1 text-xs font-semibold text-brand-violet">{c.category.name}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-semibold leading-snug group-hover:text-brand-purple">{c.title}</h3>
        {c.subtitle && <p className="mt-2 line-clamp-2 text-sm text-brand-violet/65">{c.subtitle}</p>}
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-brand-violet/60">
          <span className="inline-flex items-center gap-1"><Icon size={14} />{c.mode === "HYBRID" ? "Online & physical" : c.mode === "ONLINE" ? "Online" : "Physical"}</span>
          {c.durationWeeks && <span className="inline-flex items-center gap-1"><Clock size={14} />{c.durationWeeks} weeks</span>}
          <span className="capitalize">{c.level.toLowerCase()}</span>
        </div>
        <div className="mt-auto pt-5 text-base font-bold text-brand-purple">{formatPrice(c.priceCents, c.currency, c.isFree)}</div>
      </div>
    </Link>
  );
}
