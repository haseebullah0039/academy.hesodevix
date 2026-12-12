import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BadgeCheck, Code2, ExternalLink, Github, Linkedin, Megaphone, Palette } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { BRAND } from "@/lib/brand";

export type Instructor = { slug: string; designation: string; bio: string; expertise: string[]; portfolioUrl?: string | null; user: { fullName: string; avatarUrl?: string | null } };
const FOUNDER_PHOTO = "/images/instructor-haseebullah.webp";
const AREAS = [[Code2, "Software & web development"], [Palette, "Graphic design & video editing"], [Megaphone, "Digital marketing & SEO"]] as const;

/** Instructor spotlight. Photo is the uploaded avatar, or the founder's portrait for the founder profile. LinkedIn shows only when a real URL is configured. */
export function InstructorSpotlight({ instructors }: { instructors: Instructor[] }) {
  return (
    <section aria-labelledby="instructor-heading" className="px-3 py-16 sm:px-5 sm:py-24">
      <div className="mx-auto max-w-[88rem]">
        <Reveal className="mx-auto max-w-3xl px-2 text-center">
          <p className="eyebrow justify-center">Expert instructors</p>
          <h2 id="instructor-heading" className="display mt-4 text-3xl leading-[1.08] sm:text-5xl">Learn IT skills from a <em className="font-normal text-brand-purple">working software developer.</em></h2>
          <p className="mt-5 text-lg leading-relaxed text-brand-violet/70">At HesoDevix Academy in Chakdara, Lower Dir, you are taught by the person who builds real websites, apps and business systems for clients — so every lesson reflects current tools and professional standards.</p>
        </Reveal>

        <div className="mt-12 space-y-8">
          {instructors.map((i) => {
            const founder = i.slug === "haseebullah";
            const photo = i.user.avatarUrl || (founder ? FOUNDER_PHOTO : null);
            const portfolio = i.portfolioUrl || (founder ? BRAND.founderUrl : null);
            const linkedin = founder ? BRAND.founderLinkedIn : "";
            const github = founder ? BRAND.founderGithub : "";
            return (
              <Reveal key={i.slug}>
                <article className="relative isolate overflow-hidden rounded-[2.5rem] bg-brand-ink text-white">
                  <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(50%_80%_at_0%_50%,rgba(125,64,216,.5),transparent_65%),radial-gradient(40%_50%_at_100%_100%,rgba(250,176,20,.14),transparent_70%)]" />
                  <div aria-hidden className="absolute inset-0 -z-10 opacity-[0.06] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:26px_26px]" />
                  <div className="grid items-center gap-10 md:grid-cols-[380px_1fr] lg:gap-14">
                    <div className="relative mx-auto w-full max-w-[380px] self-end px-6 pt-10 md:px-0 md:pl-8 md:pt-12">
                      <div className="relative aspect-[3/4] overflow-hidden rounded-t-[999px] rounded-b-[1.5rem] ring-1 ring-white/20">
                        {photo ? <Image src={photo} alt={`${i.user.fullName}, ${i.designation}`} fill sizes="(min-width:768px) 380px, 80vw" className="object-cover object-top" />
                          : <span className="display flex h-full w-full items-center justify-center bg-brand-violet text-8xl text-brand-orange" aria-hidden>{i.user.fullName[0]}</span>}
                      </div>
                      <span className="absolute bottom-8 right-8 flex items-center gap-2 rounded-2xl bg-brand-orange px-4 py-3 text-sm font-bold text-brand-ink shadow-lift md:-right-4"><BadgeCheck size={18} />Lead instructor</span>
                    </div>

                    <div className="px-6 pb-10 md:py-14 md:pr-12 lg:pr-16">
                      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-orange">{founder ? "Founder · HesoDevix Studio" : "Instructor"}</p>
                      <h3 className="display mt-3 text-3xl sm:text-5xl">{i.user.fullName}</h3>
                      <p className="mt-2 font-medium text-white/80">{i.designation}</p>
                      <p className="mt-5 max-w-2xl leading-relaxed text-white/70">{i.bio}</p>

                      <ul className="mt-6 grid max-w-2xl gap-3 sm:grid-cols-3">
                        {AREAS.map(([Icon, t]) => (<li key={t} className="flex items-start gap-2.5 rounded-2xl border border-white/10 bg-white/[0.05] p-3.5 text-sm text-white/80"><Icon size={17} className="mt-0.5 shrink-0 text-brand-orange" />{t}</li>))}
                      </ul>

                      <ul className="mt-6 flex flex-wrap gap-2" aria-label="Areas of expertise">{i.expertise.map((e) => <li key={e} className="rounded-full border border-white/20 px-3.5 py-1.5 text-sm text-white/85">{e}</li>)}</ul>

                      <div className="mt-8 flex flex-wrap gap-3">
                        <Link href="/instructor" className="btn-primary">Full profile <ArrowRight size={16} /></Link>
                        {portfolio && <a href={portfolio} target="_blank" rel="noopener noreferrer" className="btn-ghost-dark">Portfolio <ExternalLink size={14} /></a>}
                        {github && <a href={github} target="_blank" rel="noopener noreferrer" className="btn-ghost-dark" aria-label={`${i.user.fullName} on GitHub`}><Github size={16} />GitHub</a>}
                        {linkedin && <a href={linkedin} target="_blank" rel="noopener noreferrer" className="btn-ghost-dark" aria-label={`${i.user.fullName} on LinkedIn`}><Linkedin size={16} />LinkedIn</a>}
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>);
          })}
        </div>
      </div>
    </section>
  );
}
