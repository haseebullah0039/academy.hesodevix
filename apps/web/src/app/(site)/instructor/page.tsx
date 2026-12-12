import type { Metadata } from "next";
import Image from "next/image";
import { ExternalLink } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { serverGet } from "@/lib/api";
import { BRAND } from "@/lib/brand";
export const metadata: Metadata = { title: "Instructor — Haseebullah", description: "Haseebullah, Founder, CEO & Lead Instructor of HesoDevix Academy.", alternates: { canonical: "/instructor" } };

const FALLBACK = { designation: "Founder, CEO & Lead Instructor — HesoDevix Academy",
  bio: "Haseebullah is a software developer and the founder of HesoDevix Studio. He builds websites, web and mobile apps, desktop software and custom business systems, and also works in digital marketing and graphic design.",
  expertise: ["Software Development", "Web Development", "Digital Marketing", "SEO", "Graphic Designing", "Video Editing"], portfolioUrl: BRAND.founderUrl, user: { fullName: "Haseebullah" } };

export default async function Instructor() {
  const data = await serverGet<{ items: typeof FALLBACK[] }>("/public/instructors");
  const list = data?.items?.length ? data.items : [FALLBACK];
  return (<><PageHero eyebrow="Instructor" title="Meet your instructor." />
    <div className="container-x space-y-14 py-14">{list.map((i) => (
      <article key={i.user.fullName} className="grid gap-10 lg:grid-cols-[280px_1fr]">
        <div className="flex h-64 w-64 items-center justify-center rounded-3xl bg-brand-violet shadow-glow"><Image src="/brand/logo-icon.png" alt="HesoDevix logo" width={130} height={130} /></div>
        <div><h2 className="text-3xl font-bold">{i.user.fullName}</h2><p className="mt-1 font-medium text-brand-purple">{i.designation}</p>
          <p className="mt-5 max-w-2xl leading-relaxed text-brand-violet/75">{i.bio}</p>
          <h3 className="mt-8 font-semibold">Expertise</h3><ul className="mt-3 flex flex-wrap gap-2">{i.expertise.map((e) => <li key={e} className="rounded-full bg-brand-purple/10 px-3 py-1.5 text-sm text-brand-purple">{e}</li>)}</ul>
          {i.portfolioUrl && <a href={i.portfolioUrl} target="_blank" rel="noopener noreferrer" className="btn-purple mt-8">View portfolio <ExternalLink size={14} /></a>}</div>
      </article>))}
    </div></>);
}
