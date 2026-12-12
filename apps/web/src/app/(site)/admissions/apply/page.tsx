import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { AdmissionForm } from "@/components/AdmissionForm";
import { ADMISSION_STEPS } from "@/lib/content";

export const metadata: Metadata = { title: "Apply for Admission", description: "Apply to HesoDevix Academy online — no account required. Choose a course and our team will contact you with batch details.", alternates: { canonical: "/admissions/apply" } };

export default function Apply() {
  return (
    <div className="container-x grid gap-12 pb-14 pt-32 lg:grid-cols-[.85fr_1.15fr] lg:pb-20 lg:pt-36">
      <div>
        <p className="eyebrow">Admissions</p>
        <h1 className="display mt-4 text-4xl leading-[1.08] sm:text-5xl">Apply for admission.</h1>
        <p className="mt-5 max-w-md text-lg text-brand-violet/70">Tell us what you want to learn. No account is needed to apply — we will contact you with batch details and next steps.</p>
        <div className="relative mt-8 aspect-[16/10] overflow-hidden rounded-3xl"><Image src="/images/classroom.webp" alt="A bright, modern classroom with rows of desks" fill priority sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" /></div>
        <ol className="mt-8 space-y-4">{ADMISSION_STEPS.slice(1).map(([t, d], i) => (<li key={t} className="flex gap-4"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-ink text-sm font-semibold text-brand-orange">{i + 1}</span><div><p className="font-semibold">{t}</p><p className="text-sm text-brand-violet/65">{d}</p></div></li>))}</ol>
      </div>
      <Suspense><AdmissionForm /></Suspense>
    </div>
  );
}
