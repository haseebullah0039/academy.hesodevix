import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, CheckCircle2, ClipboardList, FileText, MessageCircle, PhoneCall, Smartphone, UserCheck, Video } from "lucide-react";
import { HostingNote } from "@/components/HostingPromo";
import { Reveal } from "@/components/ui/Reveal";
import { ADMISSION_STEPS as steps } from "@/lib/content";
import { BRAND, SITE_URL, whatsappUrl } from "@/lib/brand";

const TITLE = "Admissions — How to Apply at HesoDevix Academy, Chakdara & Online";
const DESC = "Apply for admission at HesoDevix Academy in five simple steps. No account needed: choose a course, pick physical classes in Chakdara or live online, and our team will confirm your batch and fees.";
export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: "/admissions" },
  openGraph: { title: TITLE, description: DESC, url: "/admissions", type: "website" },
};

const ICONS = [ClipboardList, PhoneCall, UserCheck, Smartphone, Video];
const HAVE = ["Your full name", "A phone or WhatsApp number we can reach", "The course you want to join", "Your preferred mode: physical in Chakdara or live online"];
const FAQ = [
  { q: "How do I apply for admission at HesoDevix Academy?", a: "Open the apply page, choose a course, select physical or online mode and a batch, and send your details. You do not need to create an account." },
  { q: "Do I need an account to apply?", a: "No. Applying is open to everyone. Admitted students receive their student portal login from the academy." },
  { q: "What happens after I apply?", a: "Our team contacts you by phone, WhatsApp or email with batch days, timings, fees and answers to your questions." },
  { q: "How do I pay the fee?", a: "Fees are shared when we contact you. Every payment is verified manually by the academy before your seat is confirmed." },
  { q: "Can I join online if I live outside Lower Dir?", a: "Yes. Choose online mode and attend live classes from anywhere in Pakistan." },
  { q: "Can I choose between physical and online classes?", a: "Yes. Many courses offer both. Each course page shows the available modes, fees and upcoming batches." },
];

export default function Admissions() {
  const ld = [
    { "@context": "https://schema.org", "@type": "WebPage", name: TITLE, url: `${SITE_URL}/admissions`, description: DESC, isPartOf: { "@type": "WebSite", name: BRAND.academy, url: SITE_URL } },
    { "@context": "https://schema.org", "@type": "HowTo", name: "How to apply for admission at HesoDevix Academy", step: steps.map(([t, d], i) => ({ "@type": "HowToStep", position: i + 1, name: t, text: d })) },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <section className="relative isolate overflow-hidden bg-brand-ink pb-20 pt-32 text-white sm:pb-24 sm:pt-40">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_85%_10%,rgba(125,64,216,.5),transparent_50%),radial-gradient(circle_at_5%_100%,rgba(250,176,20,.16),transparent_45%)]" />
        <div aria-hidden className="absolute inset-0 -z-10 opacity-[.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px]" />
        <div className="container-x grid items-center gap-10 lg:grid-cols-[1.2fr_.8fr]">
          <Reveal>
            <p className="eyebrow !text-brand-orange">Admissions</p>
            <h1 className="display mt-5 text-4xl leading-[1.05] sm:text-6xl">Enrolling is simple — <em className="font-normal text-brand-orange">apply in minutes.</em></h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">Five easy steps from application to your first class. No account needed to apply. Join physical classes in Chakdara, Lower Dir, or live online from anywhere in Pakistan.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/admissions/apply" className="btn-primary">Apply for Admission <ArrowRight size={16} /></Link>
              <Link href="/courses" className="btn-ghost-dark">Browse courses</Link>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="rounded-3xl border border-white/15 bg-white/[.06] p-6 backdrop-blur">
              <p className="text-xs font-semibold uppercase tracking-widest text-brand-orange">Keep this ready</p>
              <ul className="mt-4 space-y-3">{HAVE.map((h) => <li key={h} className="flex gap-3 text-sm text-white/85"><CheckCircle2 size={18} className="mt-0.5 shrink-0 text-brand-orange" />{h}</li>)}</ul>
              <p className="mt-5 border-t border-white/10 pt-4 text-sm text-white/60">Takes about two minutes.</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="steps-heading" className="section container-x">
        <Reveal className="max-w-2xl"><p className="eyebrow">Admission process</p>
          <h2 id="steps-heading" className="display mt-4 text-3xl leading-[1.08] sm:text-5xl">Five steps to <em className="font-normal text-brand-purple">your first class.</em></h2></Reveal>
        <ol className="relative mt-12 space-y-5 before:absolute before:bottom-6 before:left-[1.65rem] before:top-6 before:w-px before:bg-brand-purple/20 sm:before:left-[2.15rem]">{steps.map(([t, d], i) => { const I = ICONS[i]; return (
          <Reveal key={t} delay={i * 0.04}><li className="relative flex gap-4 sm:gap-6">
            <span className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-ink text-brand-orange shadow-lg sm:h-[4.5rem] sm:w-[4.5rem]"><I size={24} /></span>
            <div className="flex-1 rounded-3xl border border-brand-violet/10 bg-white p-5 transition hover:shadow-glow sm:p-6"><p className="text-xs font-semibold uppercase tracking-widest text-brand-purple">Step {i + 1}</p><h3 className="mt-1 text-lg font-bold sm:text-xl">{t}</h3><p className="mt-2 leading-relaxed text-brand-violet/70">{d}</p></div>
          </li></Reveal>); })}</ol>
      </section>

      <section aria-labelledby="modes-heading" className="container-x pb-20">
        <Reveal className="max-w-2xl"><p className="eyebrow">Choose how to learn</p><h2 id="modes-heading" className="display mt-4 text-3xl leading-[1.08] sm:text-5xl">Physical or <em className="font-normal text-brand-purple">online.</em></h2></Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {[{ icon: Building2, t: "Physical classes", d: `Attend at our campus in ${BRAND.location}. Hands-on, face-to-face teaching with instructor support.`, href: "/physical-classes", l: "About physical classes" },
            { icon: Video, t: "Live online classes", d: "Join live video classes from home, anywhere in Pakistan, with recordings, materials and instructor chat.", href: "/online-learning", l: "About online learning" }].map((m, n) => (
            <Reveal key={m.t} delay={n * 0.07}><div className="h-full rounded-3xl border border-brand-violet/10 bg-white p-7 transition hover:-translate-y-1 hover:shadow-glow">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-ink text-brand-orange"><m.icon size={22} /></span>
              <h3 className="mt-5 text-xl font-bold">{m.t}</h3><p className="mt-2 text-brand-violet/70">{m.d}</p>
              <Link href={m.href} className="mt-5 inline-flex items-center gap-1.5 font-semibold text-brand-purple">{m.l} <ArrowRight size={15} /></Link></div></Reveal>))}
        </div>
      </section>

      <section className="container-x pb-20">
        <HostingNote text="Joining a web development or WordPress course? Learn about hosting for your future website." />
        <div className="mx-auto mt-12 max-w-3xl">
          <Reveal className="text-center"><p className="eyebrow justify-center">FAQ</p><h2 className="display mt-3 text-3xl sm:text-4xl">Admission questions</h2></Reveal>
          <div className="mt-8 space-y-3">{FAQ.map((f) => (
            <details key={f.q} className="rounded-2xl border border-brand-violet/10 bg-white px-5 py-4 open:shadow-card"><summary className="cursor-pointer list-none font-semibold marker:hidden">{f.q}</summary><p className="mt-2 text-sm leading-relaxed text-brand-violet/70">{f.a}</p></details>))}</div>
        </div>
        <Reveal className="mt-14">
          <div className="relative isolate overflow-hidden rounded-[2.25rem] bg-brand-ink px-6 py-14 text-center text-white sm:px-14">
            <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_50%_0%,rgba(125,64,216,.5),transparent_70%)]" />
            <FileText className="mx-auto text-brand-orange" size={32} />
            <h2 className="display mx-auto mt-4 max-w-2xl text-3xl leading-[1.08] sm:text-4xl">Ready to start your IT career?</h2>
            <p className="mx-auto mt-4 max-w-xl text-white/70">Apply now, or WhatsApp us on {BRAND.whatsappDisplay} and we will help you choose a course and batch.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/admissions/apply" className="btn-primary">Apply for Admission <ArrowRight size={16} /></Link>
              <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="btn-ghost-dark"><MessageCircle size={16} />WhatsApp us</a>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
