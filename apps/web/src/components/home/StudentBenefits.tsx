import Link from "next/link";
import { ArrowRight, Building2, ClipboardCheck, FileDown, MessagesSquare, MonitorPlay, TrendingUp, Video, BadgeCheck } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";

const BENEFITS = [
  { Icon: Video, t: "Live classes", d: "Video, audio and screen sharing with your instructor." },
  { Icon: MonitorPlay, t: "Recorded lectures", d: "Rewatch any lesson until the concept clicks." },
  { Icon: FileDown, t: "Study materials", d: "Download notes, files and resources for every course." },
  { Icon: ClipboardCheck, t: "Assignments & feedback", d: "Practical tasks reviewed by your instructor." },
  { Icon: MessagesSquare, t: "Private instructor chat", d: "Direct, personal answers to your questions." },
  { Icon: TrendingUp, t: "Progress & attendance", d: "Track lessons completed and classes attended." },
  { Icon: BadgeCheck, t: "Verifiable certificate", d: "PDF certificate with a unique ID and QR code." },
  { Icon: Building2, t: "Online or in-person", d: "Learn live online or at our Chakdara academy." },
];

/** Student benefits — numbered editorial rows; real student-portal features only. */
export function StudentBenefits() {
  return (
    <section aria-labelledby="benefits-heading" className="section container-x">
      <div className="grid gap-12 lg:grid-cols-[.85fr_1.15fr] lg:gap-20">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">Student benefits</p>
          <h2 id="benefits-heading" className="display mt-4 text-3xl leading-[1.08] sm:text-5xl">Everything you need, <em className="font-normal text-brand-purple">in one student portal.</em></h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-brand-violet/70">Admitted students of HesoDevix Academy get a private portal for live classes, lectures, materials, assignments and progress — whether you study in Chakdara or join online.</p>
          <Link href="/admissions/apply" className="btn-primary mt-8 inline-flex">Apply for Admission <ArrowRight size={16} /></Link>
        </Reveal>

        <ol className="border-t border-brand-violet/15">
          {BENEFITS.map(({ Icon, t, d }, i) => (
            <Reveal key={t} delay={i * 0.03}>
              <li className="group flex items-center gap-4 border-b border-brand-violet/15 py-5 transition-all duration-300 hover:bg-white hover:px-5 sm:gap-6 sm:py-6 sm:hover:rounded-2xl">
                <span className="font-display w-9 shrink-0 text-xl text-brand-violet/30 transition group-hover:text-brand-purple sm:w-12 sm:text-2xl">{String(i + 1).padStart(2, "0")}</span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-semibold sm:text-xl">{t}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-brand-violet/65">{d}</p>
                </div>
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-brand-violet/15 text-brand-purple transition duration-300 group-hover:border-brand-orange group-hover:bg-brand-orange group-hover:text-brand-ink"><Icon size={20} /></span>
              </li>
            </Reveal>))}
        </ol>
      </div>
    </section>
  );
}
