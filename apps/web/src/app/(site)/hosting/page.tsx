import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, Globe, HelpCircle, LifeBuoy, MessageCircle, Server, ShoppingCart } from "lucide-react";
import { HostingerLink, HostingerMark } from "@/components/HostingPromo";
import { Reveal } from "@/components/ui/Reveal";
import { BRAND, SITE_URL, whatsappUrl } from "@/lib/brand";
import { HOSTING } from "@/lib/hosting";

const TITLE = "Web Hosting Guide — What It Is & How to Get Started | HesoDevix Academy";
const DESC = "Learn what web hosting is, why every website needs it, and how to choose WordPress or website hosting. HesoDevix Academy recommends Hostinger and helps clients set up their websites.";
export const metadata: Metadata = { title: { absolute: TITLE }, description: DESC, alternates: { canonical: "/hosting" }, openGraph: { title: TITLE, description: DESC, url: "/hosting", type: "article" } };

const FAQ = [
  { q: "What is web hosting?", a: "Web hosting is a service that stores your website's files on a server connected to the internet, so anyone can open your site at any time." },
  { q: "Why do I need hosting for my website?", a: "A website must live on a server to be visible online. Hosting provides that server space, along with security, email and tools to manage your site." },
  { q: "What is WordPress hosting?", a: "WordPress hosting is a plan prepared to run WordPress sites, often with simple installation and tools for updates and performance." },
  { q: "Does HesoDevix Academy sell hosting?", a: "No. We recommend Hostinger as a hosting provider and can help you set up and launch your website. Plans and billing are handled by Hostinger." },
  { q: "Are the Hostinger links affiliate links?", a: HOSTING.isAffiliate ? "Yes, they may be referral links. If you buy through them, HesoDevix Academy may earn a commission at no extra cost to you." : "At the moment they are plain links to Hostinger. If we add referral links in future, we will say so clearly." },
];
const STEPS = [
  ["Choose a plan", "Visit Hostinger and compare website and WordPress hosting plans for your needs."],
  ["Pick a domain", "Select or connect the domain name your visitors will type to reach you."],
  ["Complete checkout", "Create your Hostinger account and pay on Hostinger's own website."],
  ["Set up your site", "Install WordPress or upload your website. Ask us if you want help."],
];

export default function Hosting() {
  const ld = [
    { "@context": "https://schema.org", "@type": "WebPage", name: TITLE, url: `${SITE_URL}/hosting`, description: DESC, isPartOf: { "@type": "WebSite", name: BRAND.academy, url: SITE_URL } },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <section className="relative isolate overflow-hidden bg-brand-ink pb-20 pt-32 text-white sm:pb-24 sm:pt-40">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_85%_10%,rgba(125,64,216,.5),transparent_50%),radial-gradient(circle_at_5%_100%,rgba(250,176,20,.16),transparent_45%)]" />
        <div aria-hidden className="absolute inset-0 -z-10 opacity-[.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px]" />
        <div className="container-x">
          <Reveal className="max-w-3xl">
            <p className="eyebrow !text-brand-orange">Web hosting guide</p>
            <h1 className="display mt-5 text-4xl leading-[1.05] sm:text-6xl">Put your website online — <em className="font-normal text-brand-orange">the simple way.</em></h1>
            <p className="mt-6 text-lg leading-relaxed text-white/75">Every website needs hosting. Here is what hosting is, which type you need, and how HesoDevix Academy helps students and clients launch with our recommended hosting partner.</p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <HostingerLink>Visit Hostinger <ArrowUpRight size={16} /></HostingerLink>
              <span className="flex items-center gap-3 text-sm text-white/70"><span className="rounded-xl bg-white px-3 py-1.5 text-brand-ink"><HostingerMark className="h-5" /></span>{HOSTING.label}</span>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section container-x">
        <div className="grid gap-5 md:grid-cols-3">{[
          { icon: HelpCircle, t: "What is web hosting?", d: "Hosting stores your website's files on a server that is always connected to the internet, so people can visit your site 24/7." },
          { icon: Server, t: "Why is it needed?", d: "Without hosting your website has nowhere to live. A domain is the address; hosting is the building the address points to." },
          { icon: Globe, t: "Which type do I need?", d: "Use WordPress hosting for WordPress sites, or general website hosting for custom-coded sites such as HTML, React or Next.js builds." },
        ].map((c, n) => (<Reveal key={c.t} delay={n * 0.06}><div className="h-full rounded-3xl border border-brand-violet/10 bg-white p-6"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-ink text-brand-orange"><c.icon size={22} /></span><h2 className="mt-5 text-lg font-bold">{c.t}</h2><p className="mt-2 text-sm leading-relaxed text-brand-violet/65">{c.d}</p></div></Reveal>))}</div>
      </section>

      <section className="container-x pb-20">
        <div className="grid gap-10 lg:grid-cols-2">
          <Reveal><p className="eyebrow">Hostinger</p><h2 className="display mt-4 text-3xl leading-[1.08] sm:text-5xl">Hosting solutions <em className="font-normal text-brand-purple">to explore.</em></h2>
            <p className="mt-5 text-lg leading-relaxed text-brand-violet/75">Hostinger offers website hosting and WordPress hosting for beginners and professionals. Compare current plans, features and prices directly on Hostinger&apos;s website — we do not list prices here because they change.</p>
            <ul className="mt-6 space-y-3">{["Website hosting for custom-built sites", "WordPress hosting for blogs, business sites and stores", "Plans and billing managed by Hostinger"].map((x) => <li key={x} className="flex gap-3 text-brand-violet/80"><CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-600" />{x}</li>)}</ul>
            {HOSTING.offer && <p className="mt-6 inline-block rounded-full bg-brand-orange px-4 py-1.5 text-sm font-bold text-brand-ink">{HOSTING.offer}</p>}
            <div className="mt-7"><HostingerLink>Explore Hosting Plans <ArrowUpRight size={16} /></HostingerLink></div>
          </Reveal>
          <Reveal delay={0.08}><h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-brand-violet/55"><ShoppingCart size={16} />How to buy a hosting plan</h3>
            <ol className="mt-5 space-y-4">{STEPS.map(([t, d], i) => (<li key={t} className="flex gap-4 rounded-2xl border border-brand-violet/10 bg-white p-5"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-ink font-semibold text-brand-orange">{i + 1}</span><div><p className="font-bold">{t}</p><p className="mt-1 text-sm text-brand-violet/65">{d}</p></div></li>))}</ol></Reveal>
        </div>
      </section>

      <section className="container-x pb-20">
        <Reveal><div className="relative isolate overflow-hidden rounded-[2.25rem] bg-brand-ink px-6 py-12 text-white sm:px-12">
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_80%_0%,rgba(125,64,216,.5),transparent_70%)]" />
          <div className="grid items-center gap-8 lg:grid-cols-[1.3fr_.7fr]"><div><LifeBuoy className="text-brand-orange" size={30} /><h2 className="display mt-4 text-3xl leading-[1.08] sm:text-4xl">We can help you set up your website.</h2>
            <p className="mt-4 max-w-xl text-white/70">HesoDevix Studio builds websites and web apps for clients. Buy your hosting, then let us help with WordPress setup, uploading your site, domain connection and going live.</p></div>
            <div className="flex flex-wrap gap-3 lg:justify-end"><a href={whatsappUrl("Assalam o Alaikum! I need help setting up my website and hosting.")} target="_blank" rel="noopener noreferrer" className="btn-primary"><MessageCircle size={16} />Ask on WhatsApp</a><Link href="/contact" className="btn-ghost-dark">Contact us</Link></div></div>
        </div></Reveal>
      </section>

      <section className="container-x pb-20">
        <div className="mx-auto max-w-3xl">
          <Reveal className="text-center"><p className="eyebrow justify-center">FAQ</p><h2 className="display mt-3 text-3xl sm:text-4xl">Web hosting questions</h2></Reveal>
          <div className="mt-8 space-y-3">{FAQ.map((f) => (<details key={f.q} className="rounded-2xl border border-brand-violet/10 bg-white px-5 py-4 open:shadow-card"><summary className="cursor-pointer list-none font-semibold marker:hidden">{f.q}</summary><p className="mt-2 text-sm leading-relaxed text-brand-violet/70">{f.a}</p></details>))}</div>
          {HOSTING.isAffiliate && <p className="mt-8 text-center text-xs text-brand-violet/55">{HOSTING.disclosure}</p>}
          <p className="mt-4 text-center text-xs text-brand-violet/45">Hostinger is a trademark of its owner. HesoDevix Academy is an independent training academy.</p>
          <div className="mt-8 text-center"><Link href="/courses" className="btn-ghost">Browse web development courses <ArrowRight size={15} /></Link></div>
        </div>
      </section>
    </>
  );
}
