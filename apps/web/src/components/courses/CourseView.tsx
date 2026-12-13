import Image from "next/image";
import { FlagshipExtras, FLAGSHIP_SLUG } from "@/components/courses/FlagshipExtras";
import { HostingNote } from "@/components/HostingPromo";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Building2, CalendarDays, CheckCircle2, ChevronRight, Clock, Globe, Layers, MapPin, MessageCircle, MonitorPlay, Target, User, Video, Wrench } from "lucide-react";
import { BRAND, whatsappUrl } from "@/lib/brand";
import { Curriculum } from "./Curriculum";
import { ApplyPanel } from "./ApplyPanel";
import { FaqAccordion } from "./FaqAccordion";
import { batchSchedule, classLength, durationLabel, modeFee, offersOnline, offersPhysical } from "@/lib/course-ui";

type Course = any;
const arr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x) => typeof x === "string") : []);

function Section({ id, eyebrow, title, children }: { id?: string; eyebrow: string; title: React.ReactNode; children: React.ReactNode }) {
  return (<section id={id} className="scroll-mt-28"><p className="eyebrow">{eyebrow}</p><h2 className="display mt-3 text-2xl sm:text-4xl">{title}</h2><div className="mt-6">{children}</div></section>);
}

function ModeCard({ course, mode }: { course: Course; mode: "ONLINE" | "PHYSICAL" }) {
  const online = mode === "ONLINE";
  const offered = online ? offersOnline(course) : offersPhysical(course);
  const batches = (course.batches as any[]).filter((b) => b.mode === mode || b.mode === "HYBRID");
  const fee = modeFee(course, mode);
  const location = batches.map((b) => b.classroom).find(Boolean);
  const Icon = online ? Video : Building2;
  return (
    <article className={`flex h-full flex-col rounded-[1.75rem] p-6 sm:p-8 ${online ? "bg-brand-orange text-brand-ink" : "bg-brand-ink text-white"} ${offered ? "" : "opacity-60"}`}>
      <div className="flex items-center justify-between"><span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${online ? "bg-brand-ink text-brand-orange" : "bg-brand-orange text-brand-ink"}`}><Icon size={22} /></span>
        <span className={`text-xs font-bold uppercase tracking-widest ${online ? "text-brand-ink/60" : "text-white/50"}`}>{online ? "Online classes" : "Physical classes"}</span></div>
      {!offered ? <p className="mt-6 text-lg font-semibold">Not offered for this course.</p> : (<>
        <p className={`mt-6 text-sm ${online ? "text-brand-ink/70" : "text-white/60"}`}>Course fee</p>
        <p className="display text-4xl">{fee ?? "Shared on request"}</p>
        <dl className="mt-6 space-y-4 text-sm">
          <div><dt className={`font-semibold ${online ? "text-brand-ink/70" : "text-white/55"}`}>{online ? "Learning method" : "Training location"}</dt>
            <dd className="mt-1">{online ? "Live online classes with your instructor, plus recorded lectures, materials, assignments and chat in the student portal." : (location ? `${location.name}${location.location ? ` — ${location.location}` : ""}, ${BRAND.location}` : `HesoDevix Academy, ${BRAND.location}`)}</dd></div>
          <div><dt className={`font-semibold ${online ? "text-brand-ink/70" : "text-white/55"}`}>Schedule &amp; class timings</dt>
            <dd className="mt-1 space-y-2">{batches.length === 0 ? "No batch scheduled yet — apply and we will confirm the next batch." : batches.map((b) => (
              <span key={b.id} className="block"><b>{b.name}</b> · starts {new Date(b.startDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                {batchSchedule(b) && <span className="block opacity-80">{batchSchedule(b)}</span>}
                <span className="block text-xs opacity-70">{b.seatsLeft === 0 ? "Batch full" : `${b.seatsLeft} seats left`}</span></span>))}</dd></div>
        </dl>
        <a href="#apply" className={`mt-auto inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 font-bold transition ${online ? "bg-brand-ink text-white hover:bg-brand-ink/90" : "bg-brand-orange text-brand-ink hover:brightness-105"}`} style={{ marginTop: "2rem" }}>Apply for {online ? "online" : "physical"} classes <ArrowRight size={16} /></a></>)}
    </article>);
}

/** Full public course page. Used by /courses/[slug] and the admin preview. Every value comes from the database. */
export function CourseView({ course: c, preview = false }: { course: Course; preview?: boolean }) {
  const outcomes = arr(c.outcomes), requirements = arr(c.requirements), tools = arr(c.tools), highlights = arr(c.highlights);
  const faqs: { question: string; answer: string }[] = Array.isArray(c.faqs) ? c.faqs : [];
  const facts = [
    { Icon: Clock, k: "Duration", v: durationLabel(c.durationWeeks) }, { Icon: CalendarDays, k: "Training days", v: c.totalDays ? `${c.totalDays} days` : null },
    { Icon: Layers, k: "Classes per week", v: c.classesPerWeek ? `${c.classesPerWeek} classes` : null }, { Icon: MonitorPlay, k: "Daily class", v: classLength(c.classMinutes) },
    { Icon: Target, k: "Level", v: c.level.charAt(0) + c.level.slice(1).toLowerCase() },
    { Icon: Globe, k: "Learning mode", v: c.mode === "HYBRID" ? "Online & physical" : c.mode === "ONLINE" ? "Online" : "Physical" },
  ].filter((f) => f.v);
  const lessonCount = c.modules.reduce((n: number, m: any) => n + m.lessons.length, 0);
  const ld = { "@context": "https://schema.org", "@type": "Course", name: c.title, description: c.description.slice(0, 300), url: `${BRAND.academyUrl}/courses/${c.slug}`,
    provider: { "@type": "EducationalOrganization", name: BRAND.academy, sameAs: BRAND.academyUrl },
    ...(c.instructor ? { instructor: { "@type": "Person", name: c.instructor.user.fullName } } : {}),
    hasCourseInstance: [offersOnline(c) && "Online", offersPhysical(c) && "Onsite"].filter(Boolean).map((m) => ({ "@type": "CourseInstance", courseMode: m,
      ...(m === "Onsite" ? { location: { "@type": "Place", name: BRAND.location } } : {}) })),
    offers: [["ONLINE", c.onlinePriceCents, offersOnline(c)], ["PHYSICAL", c.physicalPriceCents, offersPhysical(c)]].filter(([, p, ok]) => ok && typeof p === "number")
      .map(([m, p]) => ({ "@type": "Offer", name: m === "ONLINE" ? "Online classes" : "Physical classes", price: ((p as number) / 100).toFixed(2), priceCurrency: c.currency })) };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      {preview && <div className="bg-amber-100 px-4 py-2 text-center text-sm font-semibold text-amber-900">Admin preview — this is how the page looks to visitors. Status: {c.status}</div>}

      {/* A. Hero */}
      <section className="relative isolate overflow-hidden bg-brand-ink pb-16 pt-32 text-white sm:pb-24 sm:pt-40">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_85%_10%,rgba(125,64,216,.5),transparent_50%),radial-gradient(circle_at_5%_100%,rgba(250,176,20,.16),transparent_45%)]" />
        <div aria-hidden className="absolute inset-0 -z-10 opacity-[.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px]" />
        <div className="container-x grid items-center gap-12 lg:grid-cols-[1.2fr_.8fr]">
          <div>
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-white/55"><Link href="/courses" className="hover:text-white">Courses</Link><ChevronRight size={14} /><Link href={`/courses?category=${c.category.slug}`} className="hover:text-white">{c.category.name}</Link></nav>
            <h1 className="display mt-5 text-4xl leading-[1.05] sm:text-6xl">{c.title}</h1>
            {c.subtitle && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/75">{c.subtitle}</p>}
            {highlights.length > 0 && <ul className="mt-6 flex flex-wrap gap-2">{highlights.map((h) => <li key={h} className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[.06] px-3.5 py-1.5 text-sm"><CheckCircle2 size={14} className="text-brand-orange" />{h}</li>)}</ul>}
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/70">
              {durationLabel(c.durationWeeks) && <span className="flex items-center gap-1.5"><Clock size={15} className="text-brand-orange" />{durationLabel(c.durationWeeks)}</span>}
              <span className="flex items-center gap-1.5"><Target size={15} className="text-brand-orange" />{c.level.charAt(0) + c.level.slice(1).toLowerCase()}</span>
              <span className={`flex items-center gap-1.5 font-semibold ${c.admissionsOpen ? "text-emerald-300" : "text-amber-300"}`}><BadgeCheck size={15} />{c.admissionsOpen ? "Admissions open" : "Admissions closed"}</span></div>
            <div className="mt-8 flex flex-wrap gap-3"><a href="#apply" className="btn-primary !px-8 !py-4">Apply Now <ArrowRight size={16} /></a>
              <a href={whatsappUrl(`Assalam o Alaikum! I want to know about the ${c.title} course.`)} target="_blank" rel="noopener noreferrer" className="btn-ghost-dark !px-8 !py-4"><MessageCircle size={16} />Ask on WhatsApp</a></div>
          </div>
          <div className="relative mx-auto w-full max-w-md">
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-[12rem] rounded-b-[2rem] bg-gradient-to-br from-brand-purple to-brand-deep ring-1 ring-white/15">
              {c.thumbnailUrl ? <Image src={c.thumbnailUrl} alt={`${c.title} course at HesoDevix Academy`} fill priority sizes="(min-width:1024px) 30vw, 90vw" className="object-cover" />
                : <div className="flex h-full items-end p-8"><span className="display text-3xl text-white/90">{c.title}</span></div>}</div>
            <span className="absolute -bottom-4 left-4 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-brand-ink shadow-xl">{c.category.name}</span>
          </div>
        </div>
      </section>

      {/* Quick facts */}
      {facts.length > 0 && <section className="container-x -mt-8 relative z-10"><dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-brand-violet/10 bg-brand-violet/10 shadow-card sm:grid-cols-3 lg:grid-cols-6">
        {facts.map(({ Icon, k, v }) => (<div key={k} className="bg-white p-5"><Icon size={18} className="text-brand-purple" /><dt className="mt-3 text-xs uppercase tracking-wider text-brand-violet/50">{k}</dt><dd className="mt-1 font-semibold">{v}</dd></div>))}</dl></section>}

      <div className="container-x space-y-20 py-16 sm:py-24">
        {/* B. Overview */}
        <Section eyebrow="Course overview" title={<>What you will learn in <em className="font-normal text-brand-purple">{c.title}</em></>}>
          <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
            <div><p className="whitespace-pre-line text-lg leading-relaxed text-brand-violet/75">{c.description}</p>
              {c.audience && <div className="mt-6 rounded-2xl bg-brand-violet/[.04] p-5"><p className="flex items-center gap-2 font-semibold"><User size={16} className="text-brand-purple" />Who should take this course</p><p className="mt-2 whitespace-pre-line text-brand-violet/70">{c.audience}</p></div>}</div>
            {outcomes.length > 0 && <div><h3 className="font-semibold">What you will achieve</h3><ul className="mt-4 space-y-3">{outcomes.map((o) => <li key={o} className="flex gap-3 text-brand-violet/75"><CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-600" />{o}</li>)}</ul></div>}
          </div>
        </Section>

        {/* D. Online & physical fees */}
        <Section id="fees" eyebrow="Fees &amp; schedules" title={<>Choose how you want to <em className="font-normal text-brand-purple">learn.</em></>}>
          <div className="grid gap-5 md:grid-cols-2"><ModeCard course={c} mode="ONLINE" /><ModeCard course={c} mode="PHYSICAL" /></div>
          <p className="mt-4 text-sm text-brand-violet/55">Fees are set by the academy for each learning mode. Final fee and batch are confirmed when your application is reviewed.</p>
        </Section>

        {/web|wordpress|html|css|javascript|react|next|php|full-?stack|frontend|backend|software/i.test(`${c.title} ${c.subtitle ?? ""}`) && <HostingNote text={/wordpress/i.test(c.title) ? "Building a WordPress site? Choose WordPress hosting to publish it online." : "Ready to publish your projects? Compare hosting plans with our recommended hosting partner."} />}

        {/* E. Curriculum */}
        <Section eyebrow="Curriculum" title={<>Course <em className="font-normal text-brand-purple">curriculum.</em></>}>
          {c.modules.length === 0 ? <p className="rounded-2xl bg-brand-violet/[.04] p-6 text-brand-violet/65">The detailed curriculum for this course will be published soon.</p>
            : <><p className="mb-5 text-brand-violet/65">{c.modules.length} module{c.modules.length === 1 ? "" : "s"} · {lessonCount} topic{lessonCount === 1 ? "" : "s"}</p><Curriculum modules={c.modules} /></>}
        </Section>

        {/* G. Requirements */}
        {c.slug === FLAGSHIP_SLUG && <FlagshipExtras />}

        {(requirements.length > 0 || tools.length > 0) && <Section eyebrow="Requirements" title={<>Before you <em className="font-normal text-brand-purple">start.</em></>}>
          <div className="grid gap-5 md:grid-cols-2">
            {requirements.length > 0 && <div className="rounded-2xl border border-brand-violet/10 bg-white p-6"><h3 className="font-semibold">Prerequisites</h3><ul className="mt-3 list-disc space-y-2 pl-5 text-brand-violet/70">{requirements.map((r) => <li key={r}>{r}</li>)}</ul></div>}
            {tools.length > 0 && <div className="rounded-2xl border border-brand-violet/10 bg-white p-6"><h3 className="flex items-center gap-2 font-semibold"><Wrench size={16} className="text-brand-purple" />Software &amp; equipment</h3><ul className="mt-3 flex flex-wrap gap-2">{tools.map((t) => <li key={t} className="rounded-full bg-brand-purple/10 px-3 py-1 text-sm text-brand-purple">{t}</li>)}</ul></div>}
          </div></Section>}

        {/* H. Instructor */}
        {c.instructor && <Section eyebrow="Your instructor" title={<>Learn from <em className="font-normal text-brand-purple">{c.instructor.user.fullName}</em></>}>
          <div className="flex flex-col gap-6 rounded-3xl border border-brand-violet/10 bg-white p-6 sm:flex-row sm:p-8">
            <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl bg-brand-violet/10">{c.instructor.user.avatarUrl ? <Image src={c.instructor.user.avatarUrl} alt={c.instructor.user.fullName} fill sizes="112px" className="object-cover" /> : <User className="m-auto mt-7 text-brand-violet/40" size={48} />}</div>
            <div><h3 className="text-xl font-semibold">{c.instructor.user.fullName}</h3><p className="text-sm font-medium text-brand-purple">{c.instructor.designation}</p>
              <p className="mt-3 leading-relaxed text-brand-violet/70">{c.instructor.bio}</p>
              {arr(c.instructor.expertise).length > 0 && <ul className="mt-4 flex flex-wrap gap-2">{arr(c.instructor.expertise).map((x) => <li key={x} className="rounded-full bg-brand-violet/[.06] px-3 py-1 text-xs">{x}</li>)}</ul>}
              <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold text-brand-purple"><Link href="/instructor">View instructors</Link>{c.instructor.portfolioUrl && <a href={c.instructor.portfolioUrl} target="_blank" rel="noopener noreferrer">Portfolio</a>}</div></div></div></Section>}

        {/* I. FAQs */}
        {faqs.length > 0 && <Section eyebrow="FAQs" title={<>Questions about <em className="font-normal text-brand-purple">this course.</em></>}><FaqAccordion items={faqs} /></Section>}

        {/* J. Apply */}
        <Section id="apply" eyebrow="Apply for this course" title={<>Apply for <em className="font-normal text-brand-purple">{c.title}.</em></>}>
          <div className="grid gap-8 lg:grid-cols-[1.3fr_.7fr]">
            <ApplyPanel course={c} />
            <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
              <div className="rounded-3xl bg-brand-ink p-6 text-white"><p className="font-semibold">Need help choosing?</p><p className="mt-1 text-sm text-white/65">Message us on WhatsApp — our team replies personally.</p>
                <a href={whatsappUrl(`Assalam o Alaikum! I want to apply for ${c.title}.`)} target="_blank" rel="noopener noreferrer" className="mt-4 flex items-center justify-center gap-2 rounded-full bg-[#25D366] py-3 font-bold text-white"><MessageCircle size={17} />WhatsApp {BRAND.whatsappDisplay}</a></div>
              <div className="rounded-3xl border border-brand-violet/10 bg-white p-6 text-sm"><p className="flex items-center gap-2 font-semibold"><MapPin size={16} className="text-brand-purple" />Visit us</p><p className="mt-2 text-brand-violet/65">{BRAND.location}</p></div>
            </aside>
          </div>
        </Section>
      </div>
    </>
  );
}
