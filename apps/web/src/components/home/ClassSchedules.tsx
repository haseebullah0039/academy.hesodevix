import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Building2, CalendarClock, Clock, MapPin, Monitor, Users, Video } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { DAYS } from "@/lib/content";

export type ScheduleBatch = { id: string; name: string; mode: string; startDate: string; seatsLeft: number; course: { slug: string; title: string }; classroom?: { name: string } | null; schedules: { weekday: number; startTime: string; endTime: string }[] };
const modeLabel = (m: string) => (m === "ONLINE" ? "Live online" : m === "PHYSICAL" ? "Physical · Chakdara" : "Physical & online");

/** Class schedules & timings. Batches, days, times and seats are live data from the academy; nothing is invented. */
export function ClassSchedules({ batches }: { batches: ScheduleBatch[] }) {
  return (
    <section id="schedules" aria-labelledby="schedule-heading" className="px-3 py-16 sm:px-5 sm:py-24">
      <div className="relative isolate mx-auto max-w-[88rem] overflow-hidden rounded-[2.5rem] bg-brand-ink text-white">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(50%_70%_at_100%_0%,rgba(125,64,216,.45),transparent_60%),radial-gradient(40%_50%_at_0%_100%,rgba(250,176,20,.14),transparent_70%)]" />
        <div aria-hidden className="absolute inset-0 -z-10 opacity-[0.06] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:26px_26px]" />

        <div className="grid gap-12 px-6 py-14 sm:px-12 lg:grid-cols-[.85fr_1.15fr] lg:gap-16 lg:px-16 lg:py-20">
          <Reveal>
            <p className="eyebrow !text-brand-orange">Class schedules &amp; timings</p>
            <h2 id="schedule-heading" className="display mt-4 text-3xl leading-[1.08] sm:text-5xl">Flexible class timings, <em className="font-normal text-brand-orange">in Chakdara or online.</em></h2>
            <p className="mt-5 text-lg leading-relaxed text-white/70">Join IT courses in web development, design and digital marketing with fixed weekly batch timings. Attend physical classes at our academy in Chakdara, Lower Dir, or take the same course in a live online class.</p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-5"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-orange text-brand-ink"><Building2 size={19} /></span><h3 className="mt-3 font-semibold">Physical classes</h3><p className="mt-1 text-sm leading-relaxed text-white/60">In person at our Chakdara academy with your instructor in the room.</p></div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-5"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-orange text-brand-ink"><Video size={19} /></span><h3 className="mt-3 font-semibold">Live online classes</h3><p className="mt-1 text-sm leading-relaxed text-white/60">Join from home with live video, audio and screen sharing.</p></div>
            </div>

            <div className="relative mt-6 hidden aspect-[16/9] overflow-hidden rounded-2xl ring-1 ring-white/15 lg:block"><Image src="/images/classroom.webp" alt="A classroom with rows of desks at HesoDevix Academy, Chakdara" fill sizes="35vw" className="object-cover" /><div aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-ink/60 to-transparent" /></div>
          </Reveal>

          <Reveal delay={0.08} className="flex flex-col">
            {batches.length ? (
              <ul className="space-y-4">
                {batches.map((b) => {
                  const days = new Set(b.schedules.map((s) => s.weekday));
                  const full = b.seatsLeft <= 0;
                  return (
                    <li key={b.id}>
                      <Link href={`/courses/${b.course.slug}`} className="group block rounded-[1.75rem] border border-white/10 bg-white/[0.05] p-5 backdrop-blur transition duration-300 hover:border-brand-orange/50 hover:bg-white/[0.09] sm:p-6">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-widest text-brand-orange">{modeLabel(b.mode)}</p>
                            <h3 className="mt-1 text-lg font-semibold group-hover:text-brand-orange sm:text-xl">{b.course.title}</h3>
                            <p className="text-sm text-white/55">{b.name}</p>
                          </div>
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${full ? "bg-red-500/20 text-red-300" : "bg-emerald-400/20 text-emerald-300"}`}><Users size={13} />{full ? "Batch full" : `${b.seatsLeft} seats left`}</span>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Class days">
                          {DAYS.map((d, n) => (<span key={d} className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${days.has(n) ? "bg-brand-orange text-brand-ink" : "bg-white/[0.06] text-white/35"}`}>{d.slice(0, 3)}</span>))}
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/75">
                          <span className="inline-flex items-center gap-1.5"><CalendarClock size={15} className="text-brand-orange" />Starts {new Date(b.startDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
                          <span className="inline-flex items-center gap-1.5"><Clock size={15} className="text-brand-orange" />{b.schedules.length ? [...new Set(b.schedules.map((s) => `${s.startTime}–${s.endTime}`))].join(" · ") : "Timings to be announced"}</span>
                          {b.classroom && <span className="inline-flex items-center gap-1.5"><MapPin size={15} className="text-brand-orange" />{b.classroom.name}</span>}
                          {b.mode === "ONLINE" && <span className="inline-flex items-center gap-1.5"><Monitor size={15} className="text-brand-orange" />Online classroom</span>}
                        </div>
                      </Link>
                    </li>);
                })}
              </ul>
            ) : (
              <div className="flex h-full flex-col justify-center rounded-[1.75rem] border border-dashed border-white/25 bg-white/[0.04] p-8 sm:p-10">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-orange/15 text-brand-orange"><CalendarClock size={26} /></span>
                <h3 className="display mt-5 text-2xl sm:text-3xl">New batch timings are announced here.</h3>
                <p className="mt-3 max-w-lg leading-relaxed text-white/65">When a batch opens, its start date, class days, timings and available seats appear on this page. Apply for admission now and we will contact you with the next batch details for physical or online classes.</p>
                <ol className="mt-6 space-y-3 text-sm text-white/75">
                  {["Apply for admission online — no account needed", "We contact you with batch days, timings and fees", "Confirm your seat and start learning"].map((t, n) => (<li key={t} className="flex items-center gap-3"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-orange text-xs font-bold text-brand-ink">{n + 1}</span>{t}</li>))}
                </ol>
                <div className="mt-8 flex flex-wrap gap-3"><Link href="/admissions/apply" className="btn-primary">Apply for Admission <ArrowRight size={16} /></Link><Link href="/contact" className="btn-ghost-dark">Ask about timings</Link></div>
              </div>)}
            {batches.length > 0 && <div className="mt-6"><Link href="/admissions/apply" className="btn-primary">Reserve your seat <ArrowRight size={16} /></Link></div>}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
