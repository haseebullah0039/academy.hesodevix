"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { ArrowRight, Play, Video } from "lucide-react";
import type { GItem } from "@/components/GalleryClient";

const POINTS = ["See how classes and projects work", "Meet the instructor and the classroom", "Get a feel for the course before you apply"];

/** Course videos managed from Admin → Gallery (published videos only). Nothing is embedded until the visitor presses play. */
export function CoursesVideo({ videos }: { videos: GItem[] }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const cur = videos[i];
  const pick = (n: number) => { setI(n); setPlaying(false); };

  return (
    <section aria-labelledby="video-heading" className="px-3 py-16 sm:px-5 sm:py-24">
      <div className="relative isolate mx-auto max-w-[88rem] overflow-hidden rounded-[2.5rem] bg-brand-ink text-white">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(50%_70%_at_0%_0%,rgba(125,64,216,.45),transparent_60%),radial-gradient(40%_50%_at_100%_100%,rgba(250,176,20,.14),transparent_70%)]" />
        <div aria-hidden className="absolute inset-0 -z-10 opacity-[0.06] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:26px_26px]" />
        <div className="grid items-center gap-12 px-6 py-14 sm:px-12 lg:grid-cols-[.8fr_1.2fr] lg:gap-16 lg:px-16 lg:py-20">
          <div>
            <p className="eyebrow !text-brand-orange">Courses video</p>
            <h2 id="video-heading" className="display mt-4 text-3xl leading-[1.08] sm:text-5xl">Watch how we teach <em className="font-normal text-brand-orange">before you join.</em></h2>
            <p className="mt-5 text-lg leading-relaxed text-white/70">Our courses are practical and project-based. Watch videos from HesoDevix Academy in Chakdara and see what learning with us is like.</p>
            <ul className="mt-6 space-y-3">{POINTS.map((p) => (<li key={p} className="flex items-start gap-3 text-[15px] text-white/80"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-orange" />{p}</li>))}</ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/courses" className="btn-primary">Explore courses <ArrowRight size={16} /></Link>
              <Link href="/admissions/apply" className="btn-ghost-dark">Apply for Admission</Link>
            </div>
          </div>

          <div>
            {cur ? (
              <>
                <div className="relative aspect-video overflow-hidden rounded-[1.75rem] bg-black shadow-lift ring-1 ring-white/15">
                  {playing ? (
                    cur.embedUrl ? <iframe src={`${cur.embedUrl}${cur.embedUrl.includes("?") ? "&" : "?"}autoplay=1`} title={cur.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" className="absolute inset-0 h-full w-full" />
                      : cur.src ? <video src={cur.src} controls autoPlay playsInline className="absolute inset-0 h-full w-full" /> : null
                  ) : (
                    <button onClick={() => setPlaying(true)} className="group absolute inset-0 block w-full text-left" aria-label={`Play video: ${cur.title}`}>
                      {cur.thumb ? <Image src={cur.thumb} alt="" fill unoptimized sizes="(min-width:1024px) 60vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
                        : <div className="absolute inset-0 bg-gradient-to-br from-brand-violet to-brand-ink" />}
                      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-ink/80 via-transparent to-brand-ink/20" />
                      <span className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brand-orange text-brand-ink shadow-lift transition group-hover:scale-110"><Play size={30} className="ml-1" fill="currentColor" /></span>
                      <span className="absolute inset-x-0 bottom-0 p-5 sm:p-6"><span className="text-[11px] font-semibold uppercase tracking-widest text-brand-orange">{cur.category.name}</span><span className="mt-1 block text-lg font-semibold sm:text-xl">{cur.title}</span></span>
                    </button>)}
                </div>
                {videos.length > 1 && (
                  <ul className="mt-4 flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="More videos">
                    {videos.map((v, n) => (
                      <li key={v.id} className="w-40 shrink-0">
                        <button onClick={() => pick(n)} aria-label={`Select video: ${v.title}`} aria-current={n === i} className={`relative block aspect-video w-full overflow-hidden rounded-xl bg-brand-violet ring-2 transition ${n === i ? "ring-brand-orange" : "opacity-70 ring-transparent hover:opacity-100"}`}>
                          {v.thumb && <Image src={v.thumb} alt="" fill unoptimized sizes="160px" className="object-cover" />}
                          <span className="absolute inset-0 flex items-center justify-center bg-brand-ink/30"><Play size={18} fill="currentColor" /></span>
                        </button>
                        <p className="mt-1.5 line-clamp-1 text-xs text-white/70">{v.title}</p>
                      </li>))}
                  </ul>)}
              </>
            ) : (
              <div className="flex aspect-video flex-col items-center justify-center rounded-[1.75rem] border border-dashed border-white/25 bg-white/[0.04] p-8 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-orange/15 text-brand-orange"><Video size={28} /></span>
                <h3 className="display mt-5 text-2xl">Course videos are coming soon.</h3>
                <p className="mt-2 max-w-sm text-sm text-white/60">Videos from our classrooms and courses will appear here once they are published.</p>
              </div>)}
          </div>
        </div>
      </div>
    </section>
  );
}
