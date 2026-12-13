import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, BadgeCheck, Building2, CalendarClock, Check, ClipboardCheck, ExternalLink, FileDown, MapPin, MessagesSquare, MonitorPlay, Sparkles, TrendingUp, Video } from "lucide-react";
import { Hero } from "@/components/home/Hero";
import { WhyChoose } from "@/components/home/WhyChoose";
import { InstructorSpotlight } from "@/components/home/InstructorSpotlight";
import { AdmissionProcess } from "@/components/home/AdmissionProcess";
import { StudentBenefits } from "@/components/home/StudentBenefits";
import { HowItWorks } from "@/components/home/HowItWorks";
import { ClassSchedules } from "@/components/home/ClassSchedules";
import { FeaturedCourses } from "@/components/home/FeaturedCourses";
import { Reveal } from "@/components/ui/Reveal";
import { type CourseCardData } from "@/components/CourseCard";
import { HostingBanner } from "@/components/HostingPromo";
import { FaqSection } from "@/components/home/FaqSection";
import { serverGet } from "@/lib/api";
import { BENEFITS, DAYS, DEFAULT_FAQS } from "@/lib/content";
import { BRAND } from "@/lib/brand";

type Cat = { slug: string; name: string; _count: { courses: number } };
type Batch = { id: string; name: string; mode: string; startDate: string; seatsLeft: number; course: { slug: string; title: string }; classroom?: { name: string } | null; schedules: { weekday: number; startTime: string; endTime: string }[] };
type Ins = { slug: string; designation: string; bio: string; expertise: string[]; portfolioUrl?: string | null; user: { fullName: string } };

const FALLBACK_INSTRUCTOR: Ins = { slug: "haseebullah", designation: "Founder, CEO & Lead Instructor — HesoDevix Academy",
  bio: "Haseebullah is a software developer and the founder of HesoDevix Studio. He builds websites, web and mobile apps, desktop software and business systems, and also works in digital marketing and graphic design.",
  expertise: ["Software Development", "Web Development", "Digital Marketing", "SEO", "Graphic Designing", "Video Editing"], portfolioUrl: BRAND.founderUrl, user: { fullName: "Haseebullah" } };

const BENEFIT_ICONS = [Video, MonitorPlay, FileDown, ClipboardCheck, MessagesSquare, TrendingUp, BadgeCheck, Building2];

const Title = ({ eyebrow, children, light = false }: { eyebrow: string; children: React.ReactNode; light?: boolean }) => (
  <div><p className={`eyebrow ${light ? "!text-brand-orange" : ""}`}>{eyebrow}</p><h2 className="display mt-4 max-w-2xl text-3xl leading-[1.1] sm:text-[2.75rem]">{children}</h2></div>
);

export default async function Home() {
  const [courses, batches, ins, faqs, tests] = await Promise.all([
    serverGet<{ items: CourseCardData[] }>("/public/courses?pageSize=6"),
    serverGet<{ items: Batch[] }>("/public/batches"),
    serverGet<{ items: Ins[] }>("/public/instructors"),
    serverGet<{ items: { question: string; answer: string }[] }>("/public/faqs"),
    serverGet<{ items: { id: string; name: string; role?: string; quote: string }[] }>("/public/testimonials"),
  ]);
  const instructors = ins?.items?.length ? ins.items : [FALLBACK_INSTRUCTOR];
  const faqItems = faqs?.items?.length ? faqs.items : DEFAULT_FAQS;

  return (
    <>
      <Hero />

      {/* About — dark feature panel */}
      <section aria-labelledby="about-heading" className="px-3 py-16 sm:px-5 sm:py-24">
        <div className="relative isolate mx-auto max-w-[88rem] overflow-hidden rounded-[2.5rem] bg-brand-ink text-white">
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(50%_70%_at_100%_0%,rgba(125,64,216,.45),transparent_60%),radial-gradient(40%_50%_at_0%_100%,rgba(250,176,20,.14),transparent_70%)]" />
          <div aria-hidden className="absolute inset-0 -z-10 opacity-[0.06] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:26px_26px]" />

          <div className="grid items-center gap-14 px-6 py-14 sm:px-12 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:px-16 lg:py-20">
            <Reveal>
              <p className="eyebrow !text-brand-orange">About HesoDevix Academy</p>
              <h2 id="about-heading" className="display mt-5 text-3xl leading-[1.08] sm:text-5xl">An IT training academy in Chakdara, <em className="font-normal text-brand-orange">built on real project experience.</em></h2>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/70">
                HesoDevix Academy is the training arm of <a className="font-medium text-white underline decoration-brand-orange decoration-2 underline-offset-4" href={BRAND.companyUrl} target="_blank" rel="noopener noreferrer">HesoDevix Studio</a>, a software house with its office in Chakdara, Lower Dir, Khyber Pakhtunkhwa, Pakistan. We teach web development, graphic design, video editing, digital marketing and SEO exactly the way they are practised on real client work.
              </p>
              <p className="mt-4 max-w-xl leading-relaxed text-white/55">
                Every course is project-based and taught by Haseebullah, a working software developer, in physical classrooms in Chakdara or in live online classes. You leave with a portfolio you can show to employers and clients, and a certificate anyone can verify online.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                <Link href="/about" className="btn-primary">Read our story <ArrowRight size={16} /></Link>
                <Link href="/courses" className="group inline-flex items-center gap-2 text-sm font-semibold underline decoration-brand-orange decoration-2 underline-offset-8">Browse courses <ArrowRight size={15} className="transition group-hover:translate-x-1" /></Link>
              </div>
            </Reveal>

            <Reveal delay={0.1} className="relative mx-auto w-full max-w-[520px] pb-12 lg:max-w-none">
              <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem] shadow-lift ring-1 ring-white/15">
                <Image src="/images/about-lecture.webp" alt="An IT instructor teaching students in a classroom at HesoDevix Academy, Chakdara" fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover object-[38%_75%]" />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-ink/50 via-transparent to-transparent" />
              </div>
              <div className="absolute -bottom-0 right-4 aspect-[4/3] w-[42%] overflow-hidden rounded-2xl border-[5px] border-brand-ink shadow-lift sm:right-8"><Image src="/images/about-class.webp" alt="Students taking notes during a practical IT class" fill sizes="20vw" className="object-cover" /></div>
              <div className="absolute bottom-2 left-4 flex items-center gap-3 rounded-2xl bg-white px-5 py-4 text-brand-ink shadow-lift sm:-left-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-orange/25"><MapPin size={20} /></span>
                <span className="text-sm leading-tight"><b className="block">Chakdara, Lower Dir</b><span className="text-brand-violet/60">Khyber Pakhtunkhwa, Pakistan</span></span>
              </div>
            </Reveal>
          </div>

          <ul className="grid border-t border-white/10 sm:grid-cols-3">
            {[[Building2, "Physical & online classes", "Attend in person at our Chakdara academy, or join live online."], [ClipboardCheck, "Project-based learning", "Real mini-projects that build your portfolio."], [BadgeCheck, "Verifiable certificate", "Finish a course and earn a certificate anyone can check."]].map(([Icon, t, d], n) => {
              const I = Icon as typeof Building2;
              return (<li key={t as string} className={`flex items-start gap-4 px-6 py-7 sm:px-10 ${n > 0 ? "border-t border-white/10 sm:border-l sm:border-t-0" : ""}`}>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-orange/15 text-brand-orange"><I size={20} /></span>
                <span><b className="block font-semibold">{t as string}</b><span className="mt-1 block text-sm leading-relaxed text-white/55">{d as string}</span></span>
              </li>);
            })}
          </ul>
        </div>
      </section>

      <WhyChoose />

      <FeaturedCourses courses={courses?.items ?? []} />

      <HowItWorks />

      <ClassSchedules batches={batches?.items ?? []} />

      <InstructorSpotlight instructors={instructors} />

      <AdmissionProcess />

      <StudentBenefits />

      {tests?.items?.length ? (
        <section className="bg-white py-20 sm:py-28"><div className="container-x"><Reveal><Title eyebrow="Student voices">What students say.</Title></Reveal>
          <div className="mt-12 grid gap-10 md:grid-cols-3">{tests.items.map((t) => (<figure key={t.id} className="border-l-2 border-brand-orange pl-6"><blockquote className="display text-xl leading-snug">“{t.quote}”</blockquote><figcaption className="mt-5 text-sm font-semibold">{t.name}{t.role && <span className="font-normal text-brand-violet/55"> — {t.role}</span>}</figcaption></figure>))}</div></div></section>
      ) : null}

      {/* FAQ */}
      <HostingBanner />

      <FaqSection items={faqItems} />

      {/* Final CTA — full-bleed photo */}
      <section className="container-x pb-24">
        <Reveal><div className="relative isolate overflow-hidden rounded-[2rem] px-8 py-20 text-center text-white sm:px-16 sm:py-28">
          <Image src="/images/cta-collab.webp" alt="" fill sizes="100vw" className="-z-20 object-cover" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-brand-ink/80" /><div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_50%_0%,rgba(125,64,216,.5),transparent_70%)]" />
          <h2 className="display mx-auto max-w-3xl text-4xl leading-[1.08] sm:text-6xl">Your next skill starts with a single application.</h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-white/75">Apply in two minutes — no account needed. Our team will guide you from there.</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3"><Link href="/admissions/apply" className="btn-primary !px-8 !py-4">Apply for Admission</Link><Link href="/courses" className="btn-ghost-dark !px-8 !py-4">Explore Courses</Link></div>
        </div></Reveal>
      </section>
    </>
  );
}
