import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, Clock, Mail, MapPin, Video } from "lucide-react";
import { HostingNote } from "@/components/HostingPromo";
import { ContactForm } from "@/components/ContactForm";
import { WhatsAppIcon } from "@/components/WhatsApp";
import { Reveal } from "@/components/ui/Reveal";
import { BRAND, SITE_URL, whatsappUrl } from "@/lib/brand";

const TITLE = "Contact HesoDevix Academy — Admissions, WhatsApp & Location in Chakdara";
const DESC = "Contact HesoDevix Academy in Chakdara, Lower Dir for admissions, course fees, batch timings and support. Message us on WhatsApp 0342 0401494, send an email or visit our campus.";
export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: "/contact" },
  openGraph: { title: TITLE, description: DESC, url: "/contact", type: "website" },
};

const FAQ = [
  { q: "How can I contact HesoDevix Academy for admission?", a: `The fastest way is WhatsApp on ${BRAND.whatsappDisplay}. You can also apply online without creating an account, or send us a message using the form on this page.` },
  { q: "Where is HesoDevix Academy located?", a: `Our campus is in ${BRAND.location}. We also teach live online classes for students anywhere in Pakistan.` },
  { q: "Can I ask about fees and batch timings?", a: "Yes. Message us on WhatsApp or use the contact form and we will share the current fees and upcoming batches for physical and online classes." },
  { q: "How soon will you reply?", a: "We reply personally. WhatsApp is the quickest channel; form and email messages are answered by email." },
];
const mapQ = encodeURIComponent("Chakdara, Lower Dir, Khyber Pakhtunkhwa, Pakistan");

export default function Contact() {
  const ld = [
    { "@context": "https://schema.org", "@type": "ContactPage", name: TITLE, url: `${SITE_URL}/contact`, description: DESC },
    { "@context": "https://schema.org", "@type": "EducationalOrganization", name: BRAND.academy, url: SITE_URL, email: BRAND.email, telephone: `+${BRAND.whatsappNumber}`,
      address: { "@type": "PostalAddress", addressLocality: "Chakdara", addressRegion: "Khyber Pakhtunkhwa", addressCountry: "PK" },
      contactPoint: [{ "@type": "ContactPoint", contactType: "admissions", telephone: `+${BRAND.whatsappNumber}`, email: BRAND.email, availableLanguage: ["English", "Urdu", "Pashto"] }] },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  const cards = [
    { icon: Mail, t: "Email", v: BRAND.email, href: `mailto:${BRAND.email}`, d: "Replies by email" },
    { icon: MapPin, t: "Campus", v: "Chakdara, Lower Dir", href: `https://www.google.com/maps/search/?api=1&query=${mapQ}`, d: "Khyber Pakhtunkhwa, Pakistan" },
    { icon: Video, t: "Online classes", v: "Live, from anywhere", href: "/online-learning", d: "Across Pakistan" },
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <section className="relative isolate overflow-hidden bg-brand-ink pb-28 pt-32 text-white sm:pb-32 sm:pt-40">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_85%_10%,rgba(125,64,216,.5),transparent_50%),radial-gradient(circle_at_5%_100%,rgba(250,176,20,.16),transparent_45%)]" />
        <div aria-hidden className="absolute inset-0 -z-10 opacity-[.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px]" />
        <div className="container-x grid items-end gap-10 lg:grid-cols-[1.2fr_.8fr]">
          <Reveal>
            <p className="eyebrow !text-brand-orange">Contact</p>
            <h1 className="display mt-5 text-4xl leading-[1.05] sm:text-6xl">Talk to the academy — <em className="font-normal text-brand-orange">we reply personally.</em></h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">Questions about admissions, course fees, batch timings or classes in Chakdara and online? Message us and our team will guide you to the right course.</p>
          </Reveal>
          <Reveal delay={0.1}>
            <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4 rounded-3xl border border-white/15 bg-white/[.07] p-5 backdrop-blur transition hover:border-[#25D366] hover:shadow-[0_20px_60px_-15px_#25D366]">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white"><WhatsAppIcon size={28} /></span>
              <span className="min-w-0"><span className="block text-xs font-semibold uppercase tracking-widest text-white/60">Fastest — WhatsApp</span><span className="block text-xl font-bold">{BRAND.whatsappDisplay}</span></span>
              <ArrowRight className="ml-auto shrink-0 transition group-hover:translate-x-1" size={18} />
            </a>
          </Reveal>
        </div>
      </section>

      <section className="container-x -mt-16 pb-20">
        <div className="relative z-10 grid gap-5 sm:grid-cols-3">{cards.map((c) => (
          <a key={c.t} href={c.href} {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="group rounded-3xl border border-brand-violet/10 bg-white p-6 shadow-card transition hover:-translate-y-1 hover:shadow-glow">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-ink text-brand-orange"><c.icon size={22} /></span>
            <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-brand-violet/50">{c.t}</p>
            <p className="mt-1 break-words font-bold text-brand-ink group-hover:text-brand-purple">{c.v}</p><p className="mt-1 text-sm text-brand-violet/60">{c.d}</p>
          </a>))}</div>

        <div className="mt-16 grid gap-10 lg:grid-cols-[.9fr_1.1fr]">
          <Reveal>
            <p className="eyebrow">Send a message</p>
            <h2 className="display mt-4 text-3xl leading-[1.08] sm:text-5xl">Tell us what you <em className="font-normal text-brand-purple">want to learn.</em></h2>
            <p className="mt-5 text-lg leading-relaxed text-brand-violet/75">Share your name, email and a short message. Mention the course you are interested in and whether you prefer physical classes in Chakdara or live online classes.</p>
            <ul className="mt-6 space-y-3 text-brand-violet/75">
              <li className="flex gap-3"><Building2 size={18} className="mt-1 shrink-0 text-brand-purple" />Physical batches at our Chakdara campus</li>
              <li className="flex gap-3"><Video size={18} className="mt-1 shrink-0 text-brand-purple" />Live online classes for students across Pakistan</li>
              <li className="flex gap-3"><Clock size={18} className="mt-1 shrink-0 text-brand-purple" />Personal replies — WhatsApp is the quickest</li>
            </ul>
            <p className="mt-6 text-sm text-brand-violet/60">Ready to join? <Link href="/admissions/apply" className="font-semibold text-brand-purple underline">Apply for admission</Link> — no account needed.</p>
          </Reveal>
          <Reveal delay={0.08}><ContactForm /></Reveal>
        </div>

        <div className="mt-16"><HostingNote text="Need a website or hosting? We can help you set up — see our recommended hosting partner." /></div>

        <Reveal className="mt-16">
          <div className="overflow-hidden rounded-[2rem] border border-brand-violet/10 bg-white shadow-card">
            <iframe title="HesoDevix Academy location — Chakdara, Lower Dir" src={`https://maps.google.com/maps?q=${mapQ}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-80 w-full border-0 sm:h-96" />
            <div className="flex flex-wrap items-center justify-between gap-3 p-5"><p className="flex items-center gap-2 font-semibold"><MapPin size={18} className="text-brand-purple" />{BRAND.location}</p>
              <a href={`https://www.google.com/maps/search/?api=1&query=${mapQ}`} target="_blank" rel="noopener noreferrer" className="btn-ghost !py-2.5 text-sm">Open in Google Maps</a></div>
          </div>
        </Reveal>

        <div className="mx-auto mt-20 max-w-3xl">
          <Reveal className="text-center"><p className="eyebrow justify-center">Quick answers</p><h2 className="display mt-3 text-3xl sm:text-4xl">Contact &amp; admissions questions</h2></Reveal>
          <div className="mt-8 space-y-3">{FAQ.map((f) => (
            <details key={f.q} className="rounded-2xl border border-brand-violet/10 bg-white px-5 py-4 open:shadow-card">
              <summary className="cursor-pointer list-none font-semibold marker:hidden">{f.q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-brand-violet/70">{f.a}</p>
            </details>))}</div>
        </div>
      </section>
    </>
  );
}
