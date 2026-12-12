import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check, PlayCircle, FileText, Lock } from "lucide-react";
import { serverGet, formatPrice } from "@/lib/api";
import { EnrollPanel } from "@/components/EnrollPanel";
import { SITE_URL } from "@/lib/brand";

type Course = any;
const load = async (slug: string) => (await serverGet<{ course: Course }>(`/public/courses/${slug}`))?.course ?? null;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = await load((await params).slug);
  if (!c) return { title: "Course not found" };
  return { title: c.seoTitle || c.title, description: c.seoDescription || c.subtitle || c.description.slice(0, 160),
    alternates: { canonical: `/courses/${c.slug}` }, openGraph: { title: c.title, description: c.subtitle ?? undefined, url: `${SITE_URL}/courses/${c.slug}` } };
}

export default async function CourseDetail({ params }: { params: Promise<{ slug: string }> }) {
  const c = await load((await params).slug);
  if (!c) notFound();
  const ld = { "@context": "https://schema.org", "@type": "Course", name: c.title, description: c.description.slice(0, 300),
    provider: { "@type": "EducationalOrganization", name: "HesoDevix Academy", sameAs: SITE_URL },
    offers: { "@type": "Offer", price: (c.priceCents / 100).toFixed(2), priceCurrency: c.currency, category: c.isFree ? "Free" : "Paid" } };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <section className="bg-brand-violet pb-14 pt-32 text-white"><div className="container-x">
        <p className="eyebrow !text-brand-orange">{c.category.name}</p><h1 className="mt-3 max-w-3xl text-4xl font-bold sm:text-5xl">{c.title}</h1>
        {c.subtitle && <p className="mt-4 max-w-2xl text-lg text-white/70">{c.subtitle}</p>}
        {c.instructor && <p className="mt-5 text-sm text-white/60">Instructor: <span className="font-semibold text-white">{c.instructor.user.fullName}</span></p>}
      </div></section>
      <div className="container-x grid gap-10 py-12 lg:grid-cols-[1fr_380px]">
        <div className="space-y-12">
          <section><h2 className="text-2xl font-bold">About this course</h2><p className="mt-4 whitespace-pre-line leading-relaxed text-brand-violet/75">{c.description}</p></section>
          {c.outcomes.length > 0 && <section><h2 className="text-2xl font-bold">What you will learn</h2><ul className="mt-4 grid gap-3 sm:grid-cols-2">{c.outcomes.map((o: string) => (<li key={o} className="flex gap-3"><Check className="mt-0.5 shrink-0 text-brand-purple" size={18} /><span>{o}</span></li>))}</ul></section>}
          {c.requirements.length > 0 && <section><h2 className="text-2xl font-bold">Requirements</h2><ul className="mt-4 list-disc space-y-2 pl-5 text-brand-violet/75">{c.requirements.map((o: string) => <li key={o}>{o}</li>)}</ul></section>}
          <section><h2 className="text-2xl font-bold">Curriculum</h2>
            <div className="mt-4 space-y-3">{c.modules.map((m: any) => (
              <details key={m.id} className="card group p-0" open><summary className="cursor-pointer list-none px-5 py-4 font-semibold">{m.title}<span className="ml-2 text-xs font-normal text-brand-violet/50">{m.lessons.length} lessons</span></summary>
                <ul className="divide-y divide-brand-violet/10 border-t border-brand-violet/10">{m.lessons.map((l: any) => (
                  <li key={l.id} className="flex items-center gap-3 px-5 py-3 text-sm">{l.type === "VIDEO" ? <PlayCircle size={16} className="text-brand-purple" /> : <FileText size={16} className="text-brand-purple" />}
                    <span className="flex-1">{l.title}</span>{!l.isPreview && <Lock size={14} className="text-brand-violet/35" aria-label="Enrolled students only" />}</li>))}</ul></details>))}
              {c.modules.length === 0 && <p className="text-brand-violet/60">Curriculum will be published soon.</p>}</div></section>
        </div>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6">
            <p className="text-3xl font-extrabold text-brand-purple">{formatPrice(c.priceCents, c.currency, c.isFree)}</p>
            <dl className="mt-5 space-y-2 text-sm"><div className="flex justify-between"><dt className="text-brand-violet/60">Level</dt><dd className="font-medium capitalize">{c.level.toLowerCase()}</dd></div>
              <div className="flex justify-between"><dt className="text-brand-violet/60">Mode</dt><dd className="font-medium">{c.mode === "HYBRID" ? "Online & physical" : c.mode === "ONLINE" ? "Online" : "Physical"}</dd></div>
              {c.durationWeeks && <div className="flex justify-between"><dt className="text-brand-violet/60">Duration</dt><dd className="font-medium">{c.durationWeeks} weeks</dd></div>}</dl>
            <EnrollPanel courseId={c.id} mode={c.mode} free={c.isFree || c.priceCents === 0} batches={c.batches} slug={c.slug} />
          </div>
        </aside>
      </div>
    </>
  );
}
