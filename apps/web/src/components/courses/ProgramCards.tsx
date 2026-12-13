import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Building2, CalendarDays, CheckCircle2, Clock, Layers, MessageCircle, Monitor, Sparkles } from "lucide-react";
import { whatsappUrl } from "@/lib/brand";
import { durationLabel, modeFee, offersOnline, offersPhysical } from "@/lib/course-ui";

/** What each combined program covers (from the program brief). Keyed by course slug; the numbers come from the database. */
const COVERS: Record<string, { label: string; covers: string[]; extra?: { k: string; v: string }[] }> = {
  "ai-powered-web-development-with-freelancing": { label: "Career program",
    covers: ["AI-Powered Development", "Frontend Development", "Backend Development", "Database Development", "Full-Stack Web Development", "Business Websites", "Portfolio Websites", "E-Commerce Development", "Web Applications", "Freelancing with Fiverr, Upwork & LinkedIn"],
    extra: [{ k: "Real-world projects", v: "10" }, { k: "Learning hours", v: "72" }] },
  "office-automation-digital-productivity": { label: "Career program",
    covers: ["Computer Fundamentals", "Microsoft Word", "Microsoft Excel", "Microsoft PowerPoint", "Email Communication", "Zoom & Google Meet", "AI Office Tools", "Microsoft Copilot", "Google Workspace", "Canva & Content Creation", "Freelancing Fundamentals"] },
};

export function ProgramCards({ programs }: { programs: any[] }) {
  if (!programs.length) return null;
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {programs.map((c) => {
        const info = COVERS[c.slug]; const closed = c.admissionsOpen === false; const total = c.totalDays;
        const facts = [
          { Icon: Clock, k: "Duration", v: durationLabel(c.durationWeeks) },
          { Icon: CalendarDays, k: "Classes", v: total ? `${total}${c.slug.startsWith("office") ? "+" : ""}` : null },
          { Icon: Layers, k: "Weekly", v: c.classesPerWeek ? `${c.classesPerWeek} per week` : null },
          { Icon: Clock, k: "Class length", v: c.classMinutes ? `${c.classMinutes / 60} hour${c.classMinutes === 60 ? "" : "s"}` : null },
          ...(info?.extra ?? []).map((e) => ({ Icon: Sparkles, k: e.k, v: e.v })),
        ].filter((f) => f.v);
        return (
          <article key={c.id} className="group flex flex-col overflow-hidden rounded-[2rem] border border-brand-violet/10 bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-glow">
            <Link href={`/courses/${c.slug}`} className="relative block aspect-[16/8] overflow-hidden bg-brand-ink">
              <Image src={c.thumbnailUrl || "/images/cat-code.webp"} alt={`${c.title} program at HesoDevix Academy`} fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-ink via-brand-ink/40 to-transparent" />
              <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-brand-orange px-3 py-1 text-xs font-bold text-brand-ink"><Sparkles size={13} />{info?.label ?? "Career program"}</span>
              <span className={`absolute right-4 top-4 rounded-full px-3 py-1 text-xs font-semibold ${closed ? "bg-white/90 text-amber-700" : "bg-emerald-500 text-white"}`}>{closed ? "Admissions closed" : "Admissions open"}</span>
              <h3 className="display absolute bottom-4 left-5 right-5 text-2xl leading-tight text-white sm:text-3xl">{c.title}</h3>
            </Link>
            <div className="flex flex-1 flex-col p-6 sm:p-8">
              {c.subtitle && <p className="leading-relaxed text-brand-violet/75">{c.subtitle}</p>}
              <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">{facts.map((f) => (
                <div key={f.k} className="rounded-2xl bg-brand-ivory px-3.5 py-3"><dt className="flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-brand-violet/50"><f.Icon size={13} />{f.k}</dt><dd className="mt-0.5 font-bold">{f.v}</dd></div>))}</dl>
              {info && <div className="mt-5"><p className="text-xs font-semibold uppercase tracking-widest text-brand-purple">What this program covers</p>
                <ul className="mt-3 grid gap-x-4 gap-y-1.5 text-sm text-brand-violet/80 sm:grid-cols-2">{info.covers.map((x) => <li key={x} className="flex gap-2"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-600" />{x}</li>)}</ul></div>}
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-brand-violet/10 pt-5 text-sm">
                {offersOnline(c) && <span className="flex items-center gap-1.5 text-brand-violet/70"><Monitor size={15} />Online <b className="text-brand-purple">{modeFee(c, "ONLINE") ?? "On request"}</b></span>}
                {offersPhysical(c) && <span className="flex items-center gap-1.5 text-brand-violet/70"><Building2 size={15} />Physical <b className="text-brand-purple">{modeFee(c, "PHYSICAL") ?? "On request"}</b></span>}
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href={closed ? `/courses/${c.slug}` : `/admissions/apply?course=${c.slug}`} className="btn-primary flex-1 sm:flex-none">{closed ? "View program" : "Apply for Admission"} <ArrowRight size={16} /></Link>
                <Link href={`/courses/${c.slug}`} className="btn-ghost">Program details</Link>
                <a href={whatsappUrl(`Assalam o Alaikum! I want to know about the ${c.title} program at HesoDevix Academy.`)} target="_blank" rel="noopener noreferrer" aria-label={`Ask about ${c.title} on WhatsApp`} className="flex h-12 w-12 items-center justify-center rounded-full border border-brand-violet/15 text-[#25D366] transition hover:bg-[#25D366] hover:text-white"><MessageCircle size={18} /></a>
              </div>
            </div>
          </article>);
      })}
    </div>
  );
}
