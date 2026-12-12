import type { Metadata } from "next";
import { GalleryClient, type GCat, type GItem } from "@/components/GalleryClient";
import { serverGet } from "@/lib/api";

export const metadata: Metadata = {
  title: "Gallery — Events, Workshops & Classroom Moments | HesoDevix Academy",
  description: "Photos and videos from HesoDevix Academy in Chakdara, Lower Dir: academy events, workshops and seminars, classroom activities, student projects, training sessions and graduation ceremonies.",
  alternates: { canonical: "/gallery" },
};

export default async function GalleryPage() {
  const [g, c] = await Promise.all([serverGet<{ items: GItem[] }>("/public/gallery"), serverGet<{ items: GCat[] }>("/public/gallery/categories")]);
  return (
    <>
      <section className="relative isolate overflow-hidden bg-brand-ink pb-16 pt-32 text-center text-white sm:pt-36">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_85%_0%,rgba(125,64,216,.38),transparent_60%),radial-gradient(40%_50%_at_0%_100%,rgba(250,176,20,.12),transparent_70%)]" />
        <div className="container-x">
          <p className="eyebrow justify-center !text-brand-orange">Academy gallery</p>
          <h1 className="display mx-auto mt-4 max-w-3xl text-4xl leading-[1.08] sm:text-6xl">Life at HesoDevix Academy.</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-white/70">Events, workshops, classroom activities, student projects and graduation ceremonies from our academy in Chakdara, Lower Dir.</p>
        </div>
      </section>
      <section className="container-x py-14 sm:py-20"><GalleryClient items={g?.items ?? []} categories={c?.items ?? []} /></section>
    </>
  );
}
