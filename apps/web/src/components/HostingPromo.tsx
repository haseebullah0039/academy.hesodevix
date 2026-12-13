import Link from "next/link";
import { ArrowUpRight, Globe, Server, ShieldCheck } from "lucide-react";
import { HOSTING } from "@/lib/hosting";

/** Shows the official logo when one is configured; otherwise a plain text name (never a recreated logo). */
export function HostingerMark({ className = "h-7" }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return HOSTING.logo ? <img src={HOSTING.logo} alt="Hostinger" className={`${className} w-auto`} /> : <span className="text-lg font-bold tracking-tight">Hostinger</span>;
}

export function HostingerLink({ children, className = "btn-primary" }: { children: React.ReactNode; className?: string }) {
  return <a href={HOSTING.url} target="_blank" rel={HOSTING.rel} className={className}>{children}</a>;
}

/** Large banner (home page). */
export function HostingBanner() {
  if (!HOSTING.enabled) return null;
  return (
    <section aria-labelledby="hosting-banner-heading" className="container-x py-10 sm:py-14">
      <div className="relative isolate overflow-hidden rounded-[2.25rem] bg-brand-ink text-white">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[url('/images/cat-code.webp')] bg-cover bg-center opacity-25" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_90%_at_90%_0%,rgba(125,64,216,.55),transparent_65%),linear-gradient(90deg,#120C24 35%,transparent)]" />
        <div className="grid items-center gap-8 px-6 py-12 sm:px-12 lg:grid-cols-[1.4fr_.6fr] lg:py-14">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex items-center rounded-xl bg-white px-3 py-1.5 text-brand-ink"><HostingerMark /></span>
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold">{HOSTING.label}</span>
            </div>
            <h2 id="hosting-banner-heading" className="display mt-5 text-3xl leading-[1.08] sm:text-5xl">Launch your website with <em className="font-normal text-brand-orange">Hostinger.</em></h2>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/75">Get your website online with reliable hosting solutions. HesoDevix Academy students and clients can explore hosting offers through our recommended hosting partner.</p>
            {HOSTING.offer && <p className="mt-3 inline-block rounded-full bg-brand-orange px-4 py-1.5 text-sm font-bold text-brand-ink">{HOSTING.offer}</p>}
            <div className="mt-7 flex flex-wrap gap-3">
              <HostingerLink>Explore Hosting Plans <ArrowUpRight size={16} /></HostingerLink>
              <Link href="/hosting" className="btn-ghost-dark">What is web hosting?</Link>
            </div>
            {HOSTING.isAffiliate && <p className="mt-5 max-w-2xl text-xs text-white/45">{HOSTING.disclosure}</p>}
          </div>
          <ul className="hidden gap-3 text-sm lg:grid">{[[Globe, "Website & WordPress hosting"], [Server, "Reliable infrastructure"], [ShieldCheck, "Help from our team to set up"]].map(([I, t]) => { const Ic = I as typeof Globe; return <li key={t as string} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[.06] px-4 py-3 backdrop-blur"><Ic size={18} className="text-brand-orange" />{t as string}</li>; })}</ul>
        </div>
      </div>
    </section>
  );
}

/** Full-width recommendation band shown above the footer on every page. */
export function HostingStrip() {
  if (!HOSTING.enabled) return null;
  return (
    <div className="border-t border-white/10 bg-gradient-to-r from-brand-violet via-brand-ink to-brand-violet">
      <div className="container-x flex flex-col items-center gap-4 py-7 text-center sm:flex-row sm:justify-between sm:text-left">
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-5">
          <span className="rounded-xl bg-white px-4 py-2.5"><HostingerMark className="h-7" /></span>
          <div><p className="font-semibold text-white">Launch your website with Hostinger</p>
            <p className="text-sm text-white/60">{HOSTING.label} for HesoDevix Academy students and clients.{HOSTING.isAffiliate && " Referral link."}</p></div>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/hosting" className="text-sm font-semibold text-white/80 underline">Hosting guide</Link>
          <a href={HOSTING.url} target="_blank" rel={HOSTING.rel} className="btn-primary !px-6 !py-3 text-sm">Explore Hosting Plans <ArrowUpRight size={15} /></a>
        </div>
      </div>
    </div>
  );
}

/** Small contextual strip for courses, admissions, footer-adjacent areas. */
export function HostingNote({ text = "Need hosting for your website or project? See our recommended hosting partner.", dark = false }: { text?: string; dark?: boolean }) {
  if (!HOSTING.enabled) return null;
  return (
    <aside aria-label="Hosting recommendation" className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${dark ? "border-white/15 bg-white/[.06] text-white" : "border-brand-violet/10 bg-white"}`}>
      <div className="flex items-center gap-3"><span className={`flex shrink-0 items-center rounded-lg px-2.5 py-1 ${dark ? "bg-white text-brand-ink" : "bg-brand-violet/[.06]"}`}><HostingerMark className="h-5" /></span>
        <p className={`text-sm ${dark ? "text-white/75" : "text-brand-violet/70"}`}>{text}{HOSTING.isAffiliate && <span className="opacity-60"> (referral link)</span>}</p></div>
      <div className="flex shrink-0 items-center gap-4 text-sm font-semibold">
        <Link href="/hosting" className={dark ? "text-white/80 underline" : "text-brand-purple underline"}>Learn more</Link>
        <a href={HOSTING.url} target="_blank" rel={HOSTING.rel} className={`inline-flex items-center gap-1 ${dark ? "text-brand-orange" : "text-brand-ink"}`}>Visit Hostinger <ArrowUpRight size={14} /></a>
      </div>
    </aside>
  );
}
