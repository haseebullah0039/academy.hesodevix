import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Building2, ExternalLink, Github, Laptop, Linkedin, MapPin, MessageCircle, Palette, Rocket, Search, ShieldCheck, Target, Video } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { serverGet } from "@/lib/api";
import { BRAND, SITE_URL, whatsappUrl } from "@/lib/brand";

const TITLE = "Haseebullah — Founder & Lead Instructor | HesoDevix Academy, Chakdara";
const DESC = "Meet Haseebullah, founder of HesoDevix Studio and lead instructor at HesoDevix Academy in Chakdara, Lower Dir. Learn web development, SEO, digital marketing and design from a working software developer — in person or live online.";
export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: "/instructor" },
  openGraph: { title: TITLE, description: DESC, url: "/instructor", type: "profile" },
};

type Inst = { designation: string; bio: string; expertise: string[]; portfolioUrl?: string | null; photoUrl?: string | null; user: { fullName: string } };
const FALLBACK: Inst = { designation: "Founder, CEO & Lead Instructor — HesoDevix Academy",
  bio: "Haseebullah is a software developer and the founder of HesoDevix Studio. He builds websites, web and mobile apps, desktop software and custom business systems, and also works in digital marketing and graphic design.",
  expertise: ["Software Development", "Web Development", "Digital Marketing", "SEO", "Graphic Designing", "Video Editing"], portfolioUrl: BRAND.founderUrl, user: { fullName: "Haseebullah" } };

const APPROACH = [
  { icon: Laptop, t: "Learn on real projects", d: "Lessons follow the same workflow used on HesoDevix Studio client work, so you practise what the industry actually does." },
  { icon: Target, t: "Clear, step-by-step teaching", d: "Every course is broken into small, practical steps with assignments, so beginners are never lost." },
  { icon: ShieldCheck, t: "Honest feedback", d: "Assignments are reviewed personally. You are told what is good, what to fix and how to improve." },
  { icon: Rocket, t: "Career-ready skills", d: "Portfolio work, freelancing basics and professional habits are part of the training, not an afterthought." },
];
const AREAS = [
  { icon: Laptop, t: "Web & software development", d: "HTML, CSS, JavaScript, React, Next.js, backend and database fundamentals, WordPress and full-stack projects." },
  { icon: Search, t: "SEO & digital marketing", d: "On-page SEO, content strategy, social media and ads, with a focus on results that can be measured." },
  { icon: Palette, t: "Graphic design & video editing", d: "Visual design, branding, UI/UX principles and video editing for social and professional use." },
];

export default async function Instructor() {
  const data = await serverGet<{ items: Inst[] }>("/public/instructors");
  const list = data?.items?.length ? data.items : [FALLBACK];
  const lead = list[0];
  const ld = {
    "@context": "https://schema.org", "@type": "ProfilePage", url: `${SITE_URL}/instructor`,
    mainEntity: { "@type": "Person", name: lead.user.fullName, jobTitle: lead.designation, description: lead.bio, knowsAbout: lead.expertise,
      url: lead.portfolioUrl || BRAND.founderUrl, image: `${SITE_URL}/images/instructor-haseebullah.webp`,
      sameAs: [lead.portfolioUrl || BRAND.founderUrl, BRAND.founderGithub, BRAND.founderLinkedIn].filter(Boolean),
      worksFor: { "@type": "EducationalOrganization", name: BRAND.academy, url: SITE_URL, address: { "@type": "PostalAddress", addressLocality: "Chakdara", addressRegion: "Khyber Pakhtunkhwa", addressCountry: "PK" } } },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />

      <section className="relative isolate overflow-hidden bg-brand-ink pb-20 pt-32 text-white sm:pt-40">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_80%_20%,rgba(125,64,216,.55),transparent_50%),radial-gradient(circle_at_0%_100%,rgba(250,176,20,.16),transparent_45%)]" />
        <div aria-hidden className="absolute inset-0 -z-10 opacity-[.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px]" />
        <div className="container-x grid items-center gap-12 lg:grid-cols-[1.15fr_.85fr]">
          <Reveal>
            <p className="eyebrow !text-brand-orange">Your instructor</p>
            <h1 className="display mt-5 text-4xl leading-[1.05] sm:text-6xl">Learn from <em className="font-normal text-brand-orange">{lead.user.fullName}</em>, a working software developer.</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">{lead.designation}. Train in person at our Chakdara campus or join live online classes — taught by the person who builds real software for real clients.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/admissions/apply" className="btn-primary">Apply for Admission <ArrowRight size={16} /></Link>
              <a href={whatsappUrl(`Assalam o Alaikum! I want to know about classes with ${lead.user.fullName} at HesoDevix Academy.`)} target="_blank" rel="noopener noreferrer" className="btn-ghost-dark"><MessageCircle size={16} />WhatsApp us</a>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/65">
              <li className="flex items-center gap-2"><Building2 size={15} className="text-brand-orange" />Physical classes</li>
              <li className="flex items-center gap-2"><Video size={15} className="text-brand-orange" />Live online classes</li>
              <li className="flex items-center gap-2"><MapPin size={15} className="text-brand-orange" />Chakdara, Lower Dir</li>
            </ul>
          </Reveal>
          <Reveal delay={0.1} className="relative mx-auto w-full max-w-sm">
            <div aria-hidden className="absolute -inset-3 -rotate-3 rounded-[2.5rem] bg-gradient-to-br from-brand-purple to-brand-orange opacity-70 blur-sm" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-white/20 bg-brand-violet">
              <Image src={lead.photoUrl || "/images/instructor-haseebullah.webp"} alt={`${lead.user.fullName}, ${lead.designation}`} fill priority sizes="(min-width:1024px) 380px, 80vw" className="object-cover object-top" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-ink/80 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5"><p className="text-xl font-bold">{lead.user.fullName}</p><p className="text-sm text-white/70">Founder, HesoDevix Studio</p></div>
            </div>
          </Reveal>
        </div>
      </section>

      {list.map((i) => (
        <section key={i.user.fullName} className="section container-x" aria-label={`About ${i.user.fullName}`}>
          <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr]">
            <Reveal>
              <p className="eyebrow">About</p>
              <h2 className="display mt-4 text-3xl leading-[1.08] sm:text-5xl">Meet <em className="font-normal text-brand-purple">{i.user.fullName}.</em></h2>
              <p className="mt-5 text-lg leading-relaxed text-brand-violet/75">{i.bio}</p>
              <p className="mt-4 leading-relaxed text-brand-violet/70">As founder of HesoDevix Studio, {i.user.fullName} started HesoDevix Academy in {BRAND.location} to give students in Lower Dir and across Pakistan access to practical IT training — with the same standards used on professional client work.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                {i.portfolioUrl && <a href={i.portfolioUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">View portfolio <ExternalLink size={14} /></a>}
                <a href={BRAND.founderGithub} target="_blank" rel="noopener noreferrer" className="btn-ghost"><Github size={15} />GitHub</a>
                {BRAND.founderLinkedIn && <a href={BRAND.founderLinkedIn} target="_blank" rel="noopener noreferrer" className="btn-ghost"><Linkedin size={15} />LinkedIn</a>}
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <h3 className="text-sm font-semibold uppercase tracking-widest text-brand-violet/55">Areas of expertise</h3>
              <ul className="mt-4 flex flex-wrap gap-2.5">{i.expertise.map((e) => <li key={e} className="rounded-full border border-brand-purple/20 bg-brand-purple/10 px-4 py-2 text-sm font-semibold text-brand-purple">{e}</li>)}</ul>
              <div className="mt-8 space-y-4">{AREAS.map((a) => (
                <div key={a.t} className="flex gap-4 rounded-2xl border border-brand-violet/10 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-glow">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-ink text-brand-orange"><a.icon size={20} /></span>
                  <div><h4 className="font-bold">{a.t}</h4><p className="mt-1 text-sm leading-relaxed text-brand-violet/65">{a.d}</p></div>
                </div>))}</div>
            </Reveal>
          </div>
        </section>))}

      <section aria-labelledby="approach-heading" className="container-x pb-20">
        <Reveal className="max-w-2xl"><p className="eyebrow">Teaching approach</p>
          <h2 id="approach-heading" className="display mt-4 text-3xl leading-[1.08] sm:text-5xl">How classes <em className="font-normal text-brand-purple">are taught.</em></h2></Reveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{APPROACH.map((a, n) => (
          <Reveal key={a.t} delay={n * 0.06}>
            <div className="h-full rounded-3xl border border-brand-violet/10 bg-white p-6">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-purple/10 text-brand-purple"><a.icon size={22} /></span>
              <h3 className="mt-5 text-lg font-bold">{a.t}</h3><p className="mt-2 text-sm leading-relaxed text-brand-violet/65">{a.d}</p>
            </div>
          </Reveal>))}</div>
      </section>

      <section className="container-x pb-20">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-[2.25rem] bg-brand-ink px-6 py-14 text-center text-white sm:px-14">
            <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_50%_0%,rgba(125,64,216,.5),transparent_70%)]" />
            <h2 className="display mx-auto max-w-2xl text-3xl leading-[1.08] sm:text-4xl">Ready to learn with HesoDevix Academy?</h2>
            <p className="mx-auto mt-4 max-w-xl text-white/70">Choose a course, pick a physical or online batch, and apply without creating an account. Questions? WhatsApp us on {BRAND.whatsappDisplay}.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/courses" className="btn-primary">Browse courses <ArrowRight size={16} /></Link>
              <Link href="/admissions/apply" className="btn-ghost-dark">Apply now</Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
