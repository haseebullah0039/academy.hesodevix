import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Award, BarChart3, Building2, CheckCircle2, ClipboardCheck, FileDown, Globe, Laptop, MessageCircle, MessagesSquare, MonitorPlay, Video, Wifi } from "lucide-react";
import { HostingNote } from "@/components/HostingPromo";
import { Reveal } from "@/components/ui/Reveal";
import { BRAND, SITE_URL, whatsappUrl } from "@/lib/brand";

const TITLE = "Online IT Courses in Pakistan — Live Classes & Student Portal | HesoDevix Academy";
const DESC = "Learn IT skills online with HesoDevix Academy: live video classes, recorded lectures, study materials, assignments, quizzes, instructor chat and verifiable certificates — from anywhere in Pakistan.";
export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: "/online-learning" },
  openGraph: { title: TITLE, description: DESC, url: "/online-learning", type: "website" },
};

const FEATURES = [
  { icon: Video, t: "Live classroom", d: "Join live classes with video, audio, screen sharing and chat directly from your browser. Ask questions in real time." },
  { icon: MonitorPlay, t: "Recorded lectures", d: "Revisit lessons whenever you need. Lectures are available only to enrolled students in your private portal." },
  { icon: FileDown, t: "Study materials", d: "Download notes, files and resources shared by your instructor for every course." },
  { icon: ClipboardCheck, t: "Assignments & quizzes", d: "Submit assignments, take quizzes and receive feedback so you know exactly where to improve." },
  { icon: MessagesSquare, t: "Instructor chat", d: "Message your instructor privately and get support between classes." },
  { icon: BarChart3, t: "Progress tracking", d: "See your course progress, assignments and results in one student dashboard." },
];
const STEPS = [
  { t: "Choose a course", d: "Browse our courses and pick the one that matches your goal." },
  { t: "Apply online", d: "Select the online mode and a batch. No account is needed to apply." },
  { t: "Get confirmed", d: "We contact you on WhatsApp or email to confirm your seat and share next steps." },
  { t: "Learn & get certified", d: "Attend live classes, finish assignments and receive a verifiable certificate." },
];
const NEEDS = [
  { icon: Laptop, t: "A laptop or computer", d: "Recommended for coding and design courses." },
  { icon: Globe, t: "A modern browser", d: "Nothing to install — classes run in your browser." },
  { icon: Wifi, t: "Stable internet", d: "A reliable connection for live video classes." },
];
const FAQ = [
  { q: "Are HesoDevix Academy online classes live?", a: "Yes. Online batches attend live video classes with the instructor, with audio, screen sharing and chat, from a web browser." },
  { q: "Can I learn online from anywhere in Pakistan?", a: "Yes. Online students can join from any city in Pakistan with a computer and an internet connection." },
  { q: "Do I need to install software?", a: "No. The live classroom and student portal run in a modern browser. Some courses may need free tools, which your instructor will guide you to install." },
  { q: "Will I get a certificate for online courses?", a: "Yes. Students who complete a course receive a PDF certificate with a unique ID and QR code that anyone can verify on our website." },
  { q: "What is the difference between online and physical classes?", a: "The curriculum is the same. Physical classes are held at our Chakdara campus, while online classes are attended live from home. Fees can differ, and each course page shows both." },
];

export default function Online() {
  const ld = [
    { "@context": "https://schema.org", "@type": "WebPage", name: TITLE, url: `${SITE_URL}/online-learning`, description: DESC, isPartOf: { "@type": "WebSite", name: BRAND.academy, url: SITE_URL } },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />

      <section className="relative isolate overflow-hidden bg-brand-ink pb-20 pt-32 text-white sm:pb-24 sm:pt-40">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_85%_10%,rgba(125,64,216,.5),transparent_50%),radial-gradient(circle_at_5%_100%,rgba(250,176,20,.16),transparent_45%)]" />
        <div aria-hidden className="absolute inset-0 -z-10 opacity-[.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px]" />
        <div className="container-x grid items-center gap-12 lg:grid-cols-[1.1fr_.9fr]">
          <Reveal>
            <p className="eyebrow !text-brand-orange">Online learning</p>
            <h1 className="display mt-5 text-4xl leading-[1.05] sm:text-6xl">A full classroom <em className="font-normal text-brand-orange">in your browser.</em></h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">Learn web development, design, SEO and more through live online classes from anywhere in Pakistan — with recorded lectures, assignments, instructor support and a verifiable certificate.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/courses" className="btn-primary">Browse courses <ArrowRight size={16} /></Link>
              <Link href="/admissions/apply" className="btn-ghost-dark">Apply online</Link>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="rounded-3xl border border-white/15 bg-white/[.06] p-4 backdrop-blur">
              <div className="flex items-center gap-1.5 px-2 pb-3"><span className="h-2.5 w-2.5 rounded-full bg-red-400" /><span className="h-2.5 w-2.5 rounded-full bg-amber-300" /><span className="h-2.5 w-2.5 rounded-full bg-emerald-400" /><span className="ml-3 flex items-center gap-1.5 rounded-full bg-red-500/90 px-2.5 py-0.5 text-[11px] font-bold"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />LIVE CLASS</span></div>
              <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-brand-purple/60 to-brand-ink">
                <Video size={56} className="text-white/80" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-xl bg-black/40 px-3 py-2 text-xs backdrop-blur"><span>Instructor · screen sharing</span><span className="text-brand-orange">Chat open</span></div>
              </div>
              <ul className="mt-4 grid grid-cols-3 gap-2 text-center text-xs text-white/75">{["Video & audio", "Screen share", "Live chat"].map((x) => <li key={x} className="rounded-xl bg-white/[.07] px-2 py-2.5">{x}</li>)}</ul>
            </div>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="features-heading" className="section container-x">
        <Reveal className="max-w-2xl"><p className="eyebrow">What you get</p>
          <h2 id="features-heading" className="display mt-4 text-3xl leading-[1.08] sm:text-5xl">Everything you need to <em className="font-normal text-brand-purple">learn online.</em></h2>
          <p className="mt-4 text-brand-violet/70">Your private student dashboard brings live classes, lectures, materials, assignments and support together in one place.</p></Reveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{FEATURES.map((f, n) => (
          <Reveal key={f.t} delay={(n % 3) * 0.06}><div className="h-full rounded-3xl border border-brand-violet/10 bg-white p-6 transition hover:-translate-y-1 hover:shadow-glow">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-ink text-brand-orange"><f.icon size={22} /></span>
            <h3 className="mt-5 text-lg font-bold">{f.t}</h3><p className="mt-2 text-sm leading-relaxed text-brand-violet/65">{f.d}</p></div></Reveal>))}</div>
      </section>

      <section aria-labelledby="how-heading" className="container-x pb-20">
        <div className="relative isolate overflow-hidden rounded-[2.25rem] bg-brand-ink px-6 py-14 text-white sm:px-12">
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_80%_0%,rgba(125,64,216,.5),transparent_70%)]" />
          <Reveal className="max-w-2xl"><p className="eyebrow !text-brand-orange">How it works</p><h2 id="how-heading" className="display mt-4 text-3xl leading-[1.08] sm:text-5xl">From application to certificate in four steps.</h2></Reveal>
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{STEPS.map((s, n) => (
            <li key={s.t} className="relative rounded-3xl border border-white/10 bg-white/[.05] p-6"><span className="font-display text-5xl font-semibold text-transparent [-webkit-text-stroke:1px_rgba(250,176,20,.8)]">{String(n + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 text-lg font-bold">{s.t}</h3><p className="mt-2 text-sm leading-relaxed text-white/65">{s.d}</p></li>))}</ol>
        </div>
      </section>

      <section aria-labelledby="needs-heading" className="container-x pb-20">
        <div className="grid gap-10 lg:grid-cols-2">
          <Reveal><p className="eyebrow">Requirements</p><h2 id="needs-heading" className="display mt-4 text-3xl leading-[1.08] sm:text-5xl">What you need <em className="font-normal text-brand-purple">to start.</em></h2>
            <p className="mt-4 text-lg leading-relaxed text-brand-violet/70">No special equipment. If you can open a website, you can join our online classes.</p>
            <ul className="mt-6 space-y-3">{["Live classes taught by the instructor, not just videos", "Same curriculum as our physical batches", "Verifiable PDF certificate with QR code on completion"].map((x) => <li key={x} className="flex gap-3 text-brand-violet/80"><CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-600" />{x}</li>)}</ul></Reveal>
          <Reveal delay={0.08} className="space-y-4">{NEEDS.map((n) => (
            <div key={n.t} className="flex items-center gap-4 rounded-2xl border border-brand-violet/10 bg-white p-5"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-purple/10 text-brand-purple"><n.icon size={22} /></span><div><h3 className="font-bold">{n.t}</h3><p className="text-sm text-brand-violet/65">{n.d}</p></div></div>))}
            <div className="flex items-center gap-4 rounded-2xl border border-brand-orange/40 bg-brand-orange/10 p-5"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-orange text-brand-ink"><Award size={22} /></span><div><h3 className="font-bold">Prefer a classroom?</h3><p className="text-sm text-brand-violet/70">Join a <Link href="/physical-classes" className="font-semibold text-brand-purple underline">physical batch in Chakdara</Link> instead.</p></div></div>
          </Reveal>
        </div>
      </section>

      <section className="container-x pb-20">
        <HostingNote text="Learning web development online? Publish your projects with our recommended hosting partner." />
        <div className="mx-auto mt-12 max-w-3xl">
          <Reveal className="text-center"><p className="eyebrow justify-center">FAQ</p><h2 className="display mt-3 text-3xl sm:text-4xl">Online learning questions</h2></Reveal>
          <div className="mt-8 space-y-3">{FAQ.map((f) => (
            <details key={f.q} className="rounded-2xl border border-brand-violet/10 bg-white px-5 py-4 open:shadow-card">
              <summary className="cursor-pointer list-none font-semibold marker:hidden">{f.q}</summary><p className="mt-2 text-sm leading-relaxed text-brand-violet/70">{f.a}</p></details>))}</div>
        </div>
        <Reveal className="mt-14">
          <div className="relative isolate overflow-hidden rounded-[2.25rem] bg-brand-ink px-6 py-14 text-center text-white sm:px-14">
            <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_50%_0%,rgba(125,64,216,.5),transparent_70%)]" />
            <h2 className="display mx-auto max-w-2xl text-3xl leading-[1.08] sm:text-4xl">Start learning online with HesoDevix Academy.</h2>
            <p className="mx-auto mt-4 max-w-xl text-white/70">Questions about batches or fees? WhatsApp us on {BRAND.whatsappDisplay}.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/admissions/apply" className="btn-primary">Apply for Admission <ArrowRight size={16} /></Link>
              <a href={whatsappUrl("Assalam o Alaikum! I want to join online classes at HesoDevix Academy.")} target="_blank" rel="noopener noreferrer" className="btn-ghost-dark"><MessageCircle size={16} />WhatsApp us</a>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
