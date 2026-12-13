import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Building2, MapPin, MessageCircle, Video } from "lucide-react";
import { CourseGrid, type GridItem } from "@/components/courses/CourseGrid";
import { HostingNote } from "@/components/HostingPromo";
import { ProgramCards } from "@/components/courses/ProgramCards";
import { Reveal } from "@/components/ui/Reveal";
import { TOPIC_COUNT, TOPIC_GROUPS } from "@/components/courses/topics";
import { BRAND, SITE_URL, whatsappUrl } from "@/lib/brand";
import { serverGet } from "@/lib/api";
import { durationLabel, modeFee, offersOnline, offersPhysical } from "@/lib/course-ui";

const TITLE = "IT Courses in Chakdara & Online — Web Development, Design, SEO | HesoDevix Academy";
const DESC = "Explore HesoDevix Academy courses: web development, graphic design, UI/UX, video editing, digital marketing, SEO, freelancing and computer essentials. Physical classes in Chakdara, Lower Dir and live online, with verifiable certificates.";
export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: "/courses" },
  openGraph: { title: TITLE, description: DESC, url: "/courses", type: "website" },
};

export default async function CoursesPage() {
  // Real published courses replace the matching topic card (same title) and link to their own page; extra published courses get their own card.
  const all = (await serverGet<{ items: any[] }>("/public/courses?pageSize=100"))?.items ?? [];
  const programs = all.filter((c) => c.isProgram); // combined career programs — shown only in "Our Available Programs"
  const real = all.filter((c) => !c.isProgram);
  const used = new Set<string>();
  const fromReal = (c: any, g: { key: string; label: string; img: string }, i: number): GridItem => ({
    key: `c-${c.slug}`, title: c.title, blurb: c.subtitle || "", groupKey: g.key, groupLabel: c.category?.name ?? g.label, img: c.thumbnailUrl || g.img, imgPos: (i * 37) % 100,
    href: `/courses/${c.slug}`, live: true, duration: durationLabel(c.durationWeeks), online: modeFee(c, "ONLINE"), physical: modeFee(c, "PHYSICAL"),
    offersOnline: offersOnline(c), offersPhysical: offersPhysical(c), openBatches: c.openBatches, closed: c.admissionsOpen === false });
  const items: GridItem[] = TOPIC_GROUPS.flatMap((g) => g.topics.map((t, i) => {
    const c = real.find((r) => r.title.trim().toLowerCase() === t.title.trim().toLowerCase());
    if (c) { used.add(c.slug); return { ...fromReal(c, g, i), blurb: c.subtitle || t.blurb }; }
    return { key: `t-${t.title}`, title: t.title, blurb: t.blurb, groupKey: g.key, groupLabel: g.label, img: g.img, imgPos: (i * 37) % 100, href: "/admissions/apply", live: false };
  }));
  for (const c of real) if (!used.has(c.slug)) items.push(fromReal(c, TOPIC_GROUPS[0], items.length));

  const ld = {
    "@context": "https://schema.org", "@type": "CollectionPage", name: TITLE, url: `${SITE_URL}/courses`, description: DESC,
    provider: { "@type": "EducationalOrganization", name: BRAND.academy, url: SITE_URL },
    mainEntity: { "@type": "ItemList", itemListElement: items.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.title, description: t.blurb })) },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />

      <section className="relative isolate overflow-hidden bg-brand-ink pb-16 pt-32 text-white sm:pb-24 sm:pt-40">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_85%_10%,rgba(125,64,216,.5),transparent_50%),radial-gradient(circle_at_5%_100%,rgba(250,176,20,.16),transparent_45%)]" />
        <div aria-hidden className="absolute inset-0 -z-10 opacity-[.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px]" />
        <div className="container-x">
          <Reveal className="max-w-4xl">
            <p className="eyebrow !text-brand-orange">Courses</p>
            <h1 className="display mt-5 text-4xl leading-[1.05] sm:text-6xl">Our courses — <em className="font-normal text-brand-orange">learn in Chakdara or online.</em></h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/75">Choose a complete career program or one of our {Math.max(items.length, TOPIC_COUNT)} individual courses in web development, design, video editing, digital marketing, SEO and computer essentials. Every course is project-based and ends with a verifiable certificate.</p>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/65">
              <li className="flex items-center gap-2"><Building2 size={15} className="text-brand-orange" />Physical batches</li>
              <li className="flex items-center gap-2"><Video size={15} className="text-brand-orange" />Live online classes</li>
              <li className="flex items-center gap-2"><BadgeCheck size={15} className="text-brand-orange" />Verifiable certificates</li>
              <li className="flex items-center gap-2"><MapPin size={15} className="text-brand-orange" />Chakdara, Lower Dir</li>
            </ul>
          </Reveal>
        </div>
      </section>

      {programs.length > 0 && (
        <section id="programs" aria-labelledby="programs-heading" className="section container-x">
          <Reveal className="mx-auto max-w-3xl text-center"><p className="eyebrow justify-center">Featured</p>
            <h2 id="programs-heading" className="display mt-4 text-3xl leading-[1.08] sm:text-5xl">Our <em className="font-normal text-brand-purple">Available Programs</em></h2>
            <p className="mt-4 text-lg text-brand-violet/70">Explore our professionally designed career-oriented programs, combining multiple practical skills into complete learning experiences.</p></Reveal>
          <div className="mt-12"><ProgramCards programs={programs} /></div>
        </section>)}

      <section id="all-courses" aria-labelledby="individual-heading" className="relative isolate overflow-hidden bg-brand-ink py-16 text-white sm:py-24">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_85%_0%,rgba(125,64,216,.4),transparent_50%),radial-gradient(circle_at_0%_100%,rgba(250,176,20,.12),transparent_45%)]" />
        <div className="container-x">
          <Reveal className="mx-auto max-w-3xl text-center"><p className="eyebrow justify-center !text-brand-orange">Individual courses</p>
            <h2 id="individual-heading" className="display mt-4 text-3xl leading-[1.08] sm:text-5xl">Explore Individual <em className="font-normal text-brand-orange">Courses</em></h2>
            <p className="mt-4 text-lg text-white/70">Looking to learn a specific skill? Explore our individual training courses and apply for the course that matches your goals.</p></Reveal>
          <div className="mt-12"><CourseGrid items={items} groups={TOPIC_GROUPS.map((g) => ({ key: g.key, label: g.label }))} /></div>
          <p className="mt-10 text-center text-sm text-white/50">Cards marked “Apply now” are open for enquiries. Fees and batches appear on a course&apos;s page once it is published; until then we share them on WhatsApp.</p>
        </div>
      </section>

      <div className="container-x pt-10"><HostingNote text="Learning web development? You will need hosting to publish your websites — see our recommended hosting partner." /></div>

      <section aria-labelledby="why-heading" className="container-x py-20">
        <div className="grid gap-10 lg:grid-cols-2">
          <Reveal><p className="eyebrow">Why learn with us</p><h2 id="why-heading" className="display mt-4 text-3xl leading-[1.08] sm:text-5xl">An IT training academy that <em className="font-normal text-brand-purple">teaches by doing.</em></h2></Reveal>
          <Reveal delay={0.08} className="space-y-4 text-lg leading-relaxed text-brand-violet/75">
            <p>HesoDevix Academy is the training arm of HesoDevix Studio, a software house in {BRAND.location}. Our courses follow the workflow we use on real client projects.</p>
            <p>Attend physical classes at our Chakdara campus or join live online classes from anywhere in Pakistan. Both include assignments with instructor feedback, a private student portal, and a PDF certificate with a unique ID and QR code that anyone can verify.</p>
          </Reveal>
        </div>
        <Reveal className="mt-12">
          <div className="relative isolate overflow-hidden rounded-[2.25rem] bg-brand-ink px-6 py-14 text-center text-white sm:px-14">
            <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_50%_0%,rgba(125,64,216,.5),transparent_70%)]" />
            <h2 className="display mx-auto max-w-2xl text-3xl leading-[1.08] sm:text-4xl">Not sure which course is right for you?</h2>
            <p className="mx-auto mt-4 max-w-xl text-white/70">Message us on WhatsApp ({BRAND.whatsappDisplay}) and we will help you choose a course and batch.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/admissions/apply" className="btn-primary">Apply for Admission <ArrowRight size={16} /></Link>
              <a href={whatsappUrl("Assalam o Alaikum! Please help me choose a course at HesoDevix Academy.")} target="_blank" rel="noopener noreferrer" className="btn-ghost-dark"><MessageCircle size={16} />WhatsApp us</a>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
