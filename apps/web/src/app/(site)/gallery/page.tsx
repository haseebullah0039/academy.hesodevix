import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, Camera, GraduationCap, MapPin, MessageCircle, Presentation, Users, Video } from "lucide-react";
import { GalleryClient, type GCat, type GItem } from "@/components/GalleryClient";
import { Reveal } from "@/components/ui/Reveal";
import { serverGet } from "@/lib/api";
import { BRAND, SITE_URL, whatsappUrl } from "@/lib/brand";

const TITLE = "Gallery — Photos & Videos from HesoDevix Academy, Chakdara";
const DESC = "See life at HesoDevix Academy in Chakdara, Lower Dir: classroom activities, workshops and seminars, student projects, training sessions, academy events and graduation ceremonies — photos and videos.";
export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: "/gallery" },
  openGraph: { title: TITLE, description: DESC, url: "/gallery", type: "website" },
};

const MOMENTS = [
  { icon: Building2, t: "Physical classroom", d: "Hands-on training at our Chakdara campus with instructor support at every step." },
  { icon: Presentation, t: "Workshops & seminars", d: "Practical sessions on web development, design, SEO and freelancing." },
  { icon: Users, t: "Student projects", d: "Real work built by our students during courses, shown with their progress." },
  { icon: GraduationCap, t: "Graduations & events", d: "Certificate moments and academy events that celebrate student achievement." },
];

export default async function GalleryPage() {
  const [g, c] = await Promise.all([serverGet<{ items: GItem[] }>("/public/gallery"), serverGet<{ items: GCat[] }>("/public/gallery/categories")]);
  const items = g?.items ?? [];
  const photos = items.filter((i) => i.type === "IMAGE").length, videos = items.length - photos;
  const ld = {
    "@context": "https://schema.org", "@type": "ImageGallery", name: TITLE, url: `${SITE_URL}/gallery`, description: DESC,
    publisher: { "@type": "EducationalOrganization", name: BRAND.academy, url: SITE_URL },
    hasPart: items.filter((i) => i.type === "IMAGE" && i.src).slice(0, 30).map((i) => ({ "@type": "ImageObject", name: i.title, description: i.description || i.title, contentUrl: `${SITE_URL}${i.src}` })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <section className="relative isolate overflow-hidden bg-brand-ink pb-16 pt-32 text-white sm:pb-20 sm:pt-40">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_85%_10%,rgba(125,64,216,.5),transparent_50%),radial-gradient(circle_at_5%_100%,rgba(250,176,20,.16),transparent_45%)]" />
        <div aria-hidden className="absolute inset-0 -z-10 opacity-[.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px]" />
        <div className="container-x text-center">
          <Reveal>
            <p className="eyebrow justify-center !text-brand-orange">Academy gallery</p>
            <h1 className="display mx-auto mt-5 max-w-4xl text-4xl leading-[1.05] sm:text-6xl">Life at HesoDevix Academy — <em className="font-normal text-brand-orange">moments from Chakdara.</em></h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/75">Classroom activities, workshops, student projects, events and graduation ceremonies from our IT training academy in Chakdara, Lower Dir.</p>
            <ul className="mx-auto mt-8 flex flex-wrap justify-center gap-3 text-sm">
              {items.length > 0 && <li className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[.06] px-4 py-2"><Camera size={15} className="text-brand-orange" />{photos} photo{photos === 1 ? "" : "s"}</li>}
              {videos > 0 && <li className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[.06] px-4 py-2"><Video size={15} className="text-brand-orange" />{videos} video{videos === 1 ? "" : "s"}</li>}
              <li className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[.06] px-4 py-2"><MapPin size={15} className="text-brand-orange" />Chakdara, Lower Dir</li>
            </ul>
          </Reveal>
        </div>
      </section>

      <section aria-label="Photos and videos" className="container-x py-14 sm:py-20"><GalleryClient items={items} categories={c?.items ?? []} /></section>

      <section aria-labelledby="moments-heading" className="container-x pb-20">
        <Reveal className="mx-auto max-w-2xl text-center"><p className="eyebrow justify-center">What you will see</p>
          <h2 id="moments-heading" className="display mt-4 text-3xl leading-[1.08] sm:text-5xl">Learning, <em className="font-normal text-brand-purple">in practice.</em></h2>
          <p className="mt-4 text-brand-violet/70">HesoDevix Academy is the training arm of HesoDevix Studio. Our gallery shows how students learn web development, design, digital marketing and computer skills — in person and online.</p></Reveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{MOMENTS.map((m, n) => (
          <Reveal key={m.t} delay={n * 0.06}><div className="h-full rounded-3xl border border-brand-violet/10 bg-white p-6 transition hover:-translate-y-1 hover:shadow-glow">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-ink text-brand-orange"><m.icon size={22} /></span>
            <h3 className="mt-5 text-lg font-bold">{m.t}</h3><p className="mt-2 text-sm leading-relaxed text-brand-violet/65">{m.d}</p></div></Reveal>))}</div>
        <Reveal className="mt-12">
          <div className="relative isolate overflow-hidden rounded-[2.25rem] bg-brand-ink px-6 py-14 text-center text-white sm:px-14">
            <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_50%_0%,rgba(125,64,216,.5),transparent_70%)]" />
            <h2 className="display mx-auto max-w-2xl text-3xl leading-[1.08] sm:text-4xl">Want to be in our next photo?</h2>
            <p className="mx-auto mt-4 max-w-xl text-white/70">Join a physical batch in Chakdara or a live online class. Apply without creating an account.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/admissions/apply" className="btn-primary">Apply for Admission <ArrowRight size={16} /></Link>
              <a href={whatsappUrl("Assalam o Alaikum! I would like to know about HesoDevix Academy admissions.")} target="_blank" rel="noopener noreferrer" className="btn-ghost-dark"><MessageCircle size={16} />WhatsApp us</a>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
