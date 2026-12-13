import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, Briefcase, Building2, ClipboardCheck, Code2, Compass, Github, Handshake, Linkedin, Megaphone, MapPin, MonitorPlay, Palette, Target, Users, Video } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { BRAND, SITE_URL } from "@/lib/brand";

const TITLE = "About HesoDevix Academy — IT Training Institute in Chakdara, Lower Dir";
const DESC = "HesoDevix Academy is the training arm of HesoDevix Studio in Chakdara, Lower Dir, Khyber Pakhtunkhwa. Learn web development, graphic design, video editing, digital marketing and SEO in physical classes or live online, with verifiable certificates.";
export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: "/about" },
  openGraph: { title: TITLE, description: DESC, url: "/about", type: "website" },
};

const VALUES = [
  { Icon: Briefcase, t: "Real-world first", d: "Lessons come from the way we build software, brands and campaigns for clients at HesoDevix Studio — not from recycled slides." },
  { Icon: ClipboardCheck, t: "Learn by building", d: "Every course is project-based. You finish with working projects and a portfolio, not just notes." },
  { Icon: Handshake, t: "Direct mentorship", d: "Live feedback and private chat with your instructor, so your questions never wait." },
  { Icon: BadgeCheck, t: "Verifiable proof", d: "Certificates carry a unique ID and QR code that employers and clients can verify on this website." },
];

const TEACH = [
  { Icon: Code2, t: "Web & Software Development", d: "Front-end, back-end and full-stack web development, built through real projects." },
  { Icon: Palette, t: "Design & Creative", d: "Graphic design, UI/UX, branding, video editing and motion graphics." },
  { Icon: Megaphone, t: "Marketing & Growth", d: "Digital marketing, SEO, social media and freelancing skills to find clients." },
  { Icon: MonitorPlay, t: "Computer Essentials", d: "Microsoft Office and everyday computer skills for study and work." },
];

const STEPS = [
  ["01", "Learn the concept", "Short, focused lessons — live or recorded — explain each idea clearly."],
  ["02", "Build real projects", "Practical assignments turn what you learned into work you can show."],
  ["03", "Get direct feedback", "Your instructor reviews your work and answers questions personally."],
  ["04", "Earn a verified certificate", "Finish the course and receive a certificate anyone can verify online."],
];

const ld = {
  "@context": "https://schema.org", "@type": "AboutPage", name: TITLE, url: `${SITE_URL}/about`, description: DESC,
  mainEntity: {
    "@type": "EducationalOrganization", name: BRAND.academy, url: SITE_URL, parentOrganization: { "@type": "Organization", name: BRAND.company, url: BRAND.companyUrl },
    founder: { "@type": "Person", name: BRAND.founder, url: BRAND.founderUrl, sameAs: [BRAND.founderGithub, BRAND.founderLinkedIn].filter(Boolean) },
    address: { "@type": "PostalAddress", addressLocality: "Chakdara", addressRegion: "Khyber Pakhtunkhwa", addressCountry: "PK" },
    areaServed: "Pakistan", knowsAbout: ["Web development", "Graphic design", "Video editing", "Digital marketing", "SEO"],
  },
};

export default function About() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />

      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-brand-ink pb-20 pt-32 text-white sm:pb-28 sm:pt-40">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_85%_10%,rgba(125,64,216,.5),transparent_50%),radial-gradient(circle_at_5%_100%,rgba(250,176,20,.16),transparent_45%)]" />
        <div aria-hidden className="absolute inset-0 -z-10 opacity-[.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px]" />
        <div className="container-x grid items-center gap-12 lg:grid-cols-[1.15fr_.85fr]">
          <Reveal>
            <p className="eyebrow !text-brand-orange">About HesoDevix Academy</p>
            <h1 className="display mt-5 text-4xl leading-[1.05] sm:text-6xl">An IT training academy in Chakdara, <em className="font-normal text-brand-orange">built by a working software house.</em></h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/75">HesoDevix Academy is the training arm of HesoDevix Studio. From our office in Chakdara, Lower Dir, Khyber Pakhtunkhwa, we teach web development, graphic design, video editing, digital marketing and SEO — in physical classes and live online — exactly the way the work is done for real clients.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/courses" className="btn-primary">Explore Courses <ArrowRight size={16} /></Link>
              <Link href="/admissions/apply" className="btn-ghost-dark">Apply for Admission</Link>
            </div>
            <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/65">
              <li className="flex items-center gap-2"><MapPin size={15} className="text-brand-orange" />Chakdara, Lower Dir</li>
              <li className="flex items-center gap-2"><Building2 size={15} className="text-brand-orange" />Physical batches</li>
              <li className="flex items-center gap-2"><Video size={15} className="text-brand-orange" />Live online classes</li>
              <li className="flex items-center gap-2"><BadgeCheck size={15} className="text-brand-orange" />Verifiable certificates</li>
            </ul>
          </Reveal>
          <Reveal delay={0.1} className="relative mx-auto w-full max-w-md">
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-[12rem] rounded-b-[2rem] ring-1 ring-white/15">
              <Image src="/images/about-class.webp" alt="Students learning in a HesoDevix Academy classroom" fill priority sizes="(min-width:1024px) 30vw, 90vw" className="object-cover" />
            </div>
            <div className="absolute -bottom-5 left-4 rounded-2xl bg-white px-5 py-4 text-brand-ink shadow-xl sm:-left-6">
              <p className="text-sm font-bold">Part of HesoDevix Studio</p>
              <p className="text-xs text-brand-violet/60">Software house · Chakdara, KP</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Story */}
      <section aria-labelledby="story-heading" className="section container-x">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <Reveal className="relative order-2 lg:order-1">
            <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem]">
              <Image src="/images/about-lecture.webp" alt="An instructor teaching IT skills to students at HesoDevix Academy" fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
            </div>
            <div aria-hidden className="absolute -bottom-4 -right-4 -z-10 h-2/3 w-2/3 rounded-[2rem] bg-brand-orange/80" />
          </Reveal>
          <Reveal className="order-1 lg:order-2">
            <p className="eyebrow">Our story</p>
            <h2 id="story-heading" className="display mt-4 text-3xl leading-[1.08] sm:text-5xl">Skills we use every day, <em className="font-normal text-brand-purple">taught properly.</em></h2>
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-brand-violet/75">
              <p><a className="font-semibold text-brand-purple underline decoration-brand-orange decoration-2 underline-offset-4" href={BRAND.companyUrl} target="_blank" rel="noopener noreferrer">HesoDevix Studio</a> is a software house in Chakdara, Lower Dir, Khyber Pakhtunkhwa, Pakistan, building websites, web apps, mobile apps, branding and business software.</p>
              <p>HesoDevix Academy exists so those same skills can be taught with real projects, direct feedback and a clear path to your first job, freelance client or business. Students in and around Chakdara can attend physical batches at our campus, and learners anywhere in Pakistan can join live online classes.</p>
              <p>Because our instructors work on real client projects, you learn the tools, workflows and habits that employers and clients actually expect.</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Mission & vision */}
      <section aria-label="Mission and vision" className="container-x">
        <div className="grid gap-5 md:grid-cols-2">
          <Reveal><article className="h-full rounded-[2rem] bg-brand-ink p-8 text-white sm:p-10">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-orange text-brand-ink"><Target size={22} /></span>
            <h2 className="display mt-5 text-2xl sm:text-3xl">Our mission</h2>
            <p className="mt-3 leading-relaxed text-white/70">To make practical, job-ready digital skills accessible to students in Chakdara, Lower Dir and across Pakistan — through hands-on teaching, honest guidance and certificates that prove real ability.</p>
          </article></Reveal>
          <Reveal delay={0.08}><article className="h-full rounded-[2rem] bg-brand-orange p-8 text-brand-ink sm:p-10">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-ink text-brand-orange"><Compass size={22} /></span>
            <h2 className="display mt-5 text-2xl sm:text-3xl">Our vision</h2>
            <p className="mt-3 leading-relaxed text-brand-ink/80">A strong local community of developers, designers and digital marketers who build careers and businesses from Khyber Pakhtunkhwa, and compete confidently in the global market.</p>
          </article></Reveal>
        </div>
      </section>

      {/* Values */}
      <section aria-labelledby="values-heading" className="section container-x">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="eyebrow justify-center">What we stand for</p>
          <h2 id="values-heading" className="display mt-4 text-3xl leading-[1.08] sm:text-5xl">Why students choose <em className="font-normal text-brand-purple">HesoDevix Academy.</em></h2>
        </Reveal>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map(({ Icon, t, d }, i) => (
            <Reveal key={t} delay={i * 0.05}>
              <article className="group h-full rounded-[1.75rem] border border-brand-violet/10 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-brand-purple/40 hover:shadow-lift">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-purple/10 text-brand-purple transition group-hover:bg-brand-orange group-hover:text-brand-ink"><Icon size={22} /></span>
                <h3 className="mt-5 text-lg font-semibold">{t}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-brand-violet/65">{d}</p>
              </article>
            </Reveal>))}
        </div>
      </section>

      {/* What we teach */}
      <section aria-labelledby="teach-heading" className="px-3 sm:px-5">
        <div className="relative isolate mx-auto max-w-[1400px] overflow-hidden rounded-[2.25rem] bg-brand-ink p-6 text-white sm:p-10 lg:p-14">
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_0%_0%,rgba(125,64,216,.45),transparent_50%),radial-gradient(circle_at_100%_100%,rgba(250,176,20,.16),transparent_45%)]" />
          <div aria-hidden className="absolute inset-0 -z-10 opacity-[.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px]" />
          <Reveal className="max-w-2xl">
            <p className="eyebrow !text-brand-orange">What we teach</p>
            <h2 id="teach-heading" className="display mt-4 text-3xl leading-[1.08] sm:text-5xl">Four skill areas, <em className="font-normal text-brand-orange">one practical academy.</em></h2>
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {TEACH.map(({ Icon, t, d }, i) => (
              <Reveal key={t} delay={i * 0.05}>
                <article className="h-full rounded-2xl border border-white/10 bg-white/[.05] p-6 transition hover:border-brand-orange/50 hover:bg-white/[.08]">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-orange/15 text-brand-orange"><Icon size={20} /></span>
                  <h3 className="mt-4 text-xl font-semibold">{t}</h3>
                  <p className="mt-2 leading-relaxed text-white/65">{d}</p>
                </article>
              </Reveal>))}
          </div>
          <Reveal className="mt-8"><Link href="/courses" className="btn-primary">Browse all courses <ArrowRight size={16} /></Link></Reveal>
        </div>
      </section>

      {/* How we teach */}
      <section aria-labelledby="how-heading" className="section container-x">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">How we teach</p>
          <h2 id="how-heading" className="display mt-4 text-3xl leading-[1.08] sm:text-5xl">Physical classes <em className="font-normal text-brand-purple">and</em> live online.</h2>
          <p className="mt-5 text-lg leading-relaxed text-brand-violet/70">Choose what suits you. Both formats follow the same practical method and lead to the same verifiable certificate.</p>
        </Reveal>
        <ol className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([n, t, d], i) => (
            <Reveal key={n} delay={i * 0.05}>
              <li className="h-full rounded-[1.75rem] border border-brand-violet/10 bg-white p-6">
                <span className="font-display text-4xl text-brand-orange">{n}</span>
                <h3 className="mt-3 text-lg font-semibold">{t}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-brand-violet/65">{d}</p>
              </li>
            </Reveal>))}
        </ol>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Reveal><div className="flex h-full gap-4 rounded-[1.75rem] bg-brand-ink p-6 text-white"><Building2 className="mt-1 shrink-0 text-brand-orange" /><div><h3 className="text-lg font-semibold">Physical classes in Chakdara</h3><p className="mt-1 text-white/70">Fixed-schedule batches at our campus in Chakdara, Lower Dir, with in-person guidance from your instructor.</p></div></div></Reveal>
          <Reveal delay={0.06}><div className="flex h-full gap-4 rounded-[1.75rem] bg-brand-orange p-6 text-brand-ink"><Video className="mt-1 shrink-0" /><div><h3 className="text-lg font-semibold">Live online classes</h3><p className="mt-1 text-brand-ink/80">Join live video classrooms with screen sharing, plus recorded lectures, materials and a private student portal.</p></div></div></Reveal>
        </div>
      </section>

      {/* Founder */}
      <section aria-labelledby="founder-heading" className="container-x">
        <Reveal>
          <div className="grid items-center gap-10 rounded-[2.25rem] border border-brand-violet/10 bg-white p-6 sm:p-10 lg:grid-cols-[.7fr_1.3fr] lg:p-12">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-xs overflow-hidden rounded-t-[10rem] rounded-b-[1.5rem]">
              <Image src="/images/instructor-haseebullah.webp" alt={`${BRAND.founder}, founder and lead instructor of HesoDevix Academy`} fill sizes="320px" className="object-cover" />
            </div>
            <div>
              <p className="eyebrow">Founder &amp; lead instructor</p>
              <h2 id="founder-heading" className="display mt-4 text-3xl sm:text-4xl">Meet {BRAND.founder}</h2>
              <p className="mt-4 text-lg leading-relaxed text-brand-violet/75">{BRAND.founder} is a working software developer and the founder of HesoDevix Studio. He leads the academy and teaches web and software development, bringing the workflow of real client projects into the classroom.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a href={BRAND.founderUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">Portfolio <ArrowUpRight size={16} /></a>
                <a href={BRAND.founderGithub} target="_blank" rel="noopener noreferrer" className="btn-ghost"><Github size={16} />GitHub</a>
                {BRAND.founderLinkedIn && <a href={BRAND.founderLinkedIn} target="_blank" rel="noopener noreferrer" className="btn-ghost"><Linkedin size={16} />LinkedIn</a>}
                <Link href="/instructor" className="btn-ghost"><Users size={16} />All instructors</Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* CTA */}
      <section className="section container-x">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-[2.25rem] bg-brand-ink px-6 py-16 text-center text-white sm:px-14 sm:py-20">
            <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_50%_0%,rgba(125,64,216,.5),transparent_70%)]" />
            <h2 className="display mx-auto max-w-2xl text-3xl leading-[1.08] sm:text-5xl">Ready to start learning at HesoDevix Academy?</h2>
            <p className="mx-auto mt-5 max-w-xl text-lg text-white/70">Apply in two minutes — no account needed. Message us on WhatsApp ({BRAND.whatsappDisplay}) or visit us in {BRAND.location}.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/admissions/apply" className="btn-primary">Apply for Admission <ArrowRight size={16} /></Link>
              <Link href="/contact" className="btn-ghost-dark">Contact the academy</Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
