import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Building2, Mail, MapPin } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { BRAND } from "@/lib/brand";

const MAPS = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Chakdara, Lower Dir, Khyber Pakhtunkhwa, Pakistan")}`;

/** Location section for the physical academy. Only facts we have: address (city level) and the public contact email. */
export function VisitCampus() {
  return (
    <section aria-labelledby="visit-heading" className="section container-x">
      <div className="grid overflow-hidden rounded-[2.5rem] bg-white shadow-card ring-1 ring-brand-violet/10 lg:grid-cols-2">
        <Reveal className="relative min-h-[320px] lg:min-h-[520px]">
          <Image src="/images/classroom.webp" alt="A classroom with desks at HesoDevix Academy in Chakdara" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-ink/80 via-brand-ink/10 to-transparent" />
          <div className="absolute bottom-6 left-6 flex items-center gap-3 rounded-2xl bg-white px-5 py-4 text-brand-ink shadow-lift">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-orange/25"><MapPin size={20} /></span>
            <span className="text-sm leading-tight"><b className="block">Chakdara, Lower Dir</b><span className="text-brand-violet/60">Khyber Pakhtunkhwa, Pakistan</span></span>
          </div>
        </Reveal>

        <Reveal delay={0.08} className="p-8 sm:p-12 lg:p-14">
          <p className="eyebrow">Visit the academy</p>
          <h2 id="visit-heading" className="display mt-4 text-3xl leading-[1.08] sm:text-5xl">Learn in person, <em className="font-normal text-brand-purple">right here in Chakdara.</em></h2>
          <p className="mt-5 text-lg leading-relaxed text-brand-violet/70">HesoDevix Academy runs from its own campus in Chakdara, Lower Dir. Visit us to see the classroom, meet your instructor and ask about the next batch before you apply.</p>

          <ul className="mt-8 space-y-4">
            <li className="flex items-start gap-4"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-purple/10 text-brand-purple"><Building2 size={20} /></span><div><b className="block">HesoDevix Academy</b><span className="text-brand-violet/65">An initiative of HesoDevix Studio</span></div></li>
            <li className="flex items-start gap-4"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-purple/10 text-brand-purple"><MapPin size={20} /></span><div><b className="block">Location</b><span className="text-brand-violet/65">{BRAND.location}</span></div></li>
            <li className="flex items-start gap-4"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-purple/10 text-brand-purple"><Mail size={20} /></span><div><b className="block">Email</b><a href={`mailto:${BRAND.email}`} className="text-brand-violet/65 underline decoration-brand-orange decoration-2 underline-offset-4 hover:text-brand-purple">{BRAND.email}</a></div></li>
          </ul>

          <div className="mt-9 flex flex-wrap gap-3">
            <a href={MAPS} target="_blank" rel="noopener noreferrer" className="btn-primary">Open in Maps <ArrowUpRight size={16} /></a>
            <Link href="/contact" className="btn-ghost">Contact us <ArrowRight size={16} /></Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
