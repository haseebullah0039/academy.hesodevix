import type { Metadata } from "next";
import { Suspense } from "react";
import { Clock, Lock, MessageCircle, ShieldCheck } from "lucide-react";
import { AdmissionForm } from "@/components/AdmissionForm";
import { ADMISSION_STEPS } from "@/lib/content";
import { BRAND, whatsappUrl } from "@/lib/brand";

const TITLE = "Apply for Admission Online — HesoDevix Academy, Chakdara";
const DESC = "Apply to HesoDevix Academy online in two minutes — no account required. Choose a course, select physical classes in Chakdara or live online, pick a batch and our team will contact you.";
export const metadata: Metadata = { title: { absolute: TITLE }, description: DESC, alternates: { canonical: "/admissions/apply" }, openGraph: { title: TITLE, description: DESC, url: "/admissions/apply", type: "website" } };

export default function Apply() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-brand-ink pb-28 pt-32 text-white sm:pb-32 sm:pt-40">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_85%_10%,rgba(125,64,216,.5),transparent_50%),radial-gradient(circle_at_5%_100%,rgba(250,176,20,.16),transparent_45%)]" />
        <div aria-hidden className="absolute inset-0 -z-10 opacity-[.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px]" />
        <div className="container-x">
          <p className="eyebrow !text-brand-orange">Admissions</p>
          <h1 className="display mt-5 max-w-3xl text-4xl leading-[1.05] sm:text-6xl">Apply for admission — <em className="font-normal text-brand-orange">no account needed.</em></h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/75">Choose your course, pick physical classes in Chakdara or live online, and send your details. We will contact you with batch days, timings and fees.</p>
          <ul className="mt-7 flex flex-wrap gap-3 text-sm">
            <li className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[.06] px-4 py-2"><Clock size={15} className="text-brand-orange" />Takes about 2 minutes</li>
            <li className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[.06] px-4 py-2"><Lock size={15} className="text-brand-orange" />No payment to apply</li>
            <li className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[.06] px-4 py-2"><ShieldCheck size={15} className="text-brand-orange" />Your details stay private</li>
          </ul>
        </div>
      </section>
      <div className="container-x -mt-16 grid gap-10 pb-20 lg:grid-cols-[1.15fr_.85fr] lg:items-start">
        <div className="relative z-10"><Suspense><AdmissionForm /></Suspense></div>
        <aside className="space-y-5 lg:sticky lg:top-28">
          <div className="rounded-3xl border border-brand-violet/10 bg-white p-6 shadow-card">
            <h2 className="display text-xl">What happens next</h2>
            <ol className="mt-5 space-y-4">{ADMISSION_STEPS.slice(1).map(([t, d], i) => (<li key={t} className="flex gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-ink text-xs font-semibold text-brand-orange">{i + 1}</span><div><p className="text-sm font-semibold">{t}</p><p className="text-xs leading-relaxed text-brand-violet/65">{d}</p></div></li>))}</ol>
          </div>
          <a href={whatsappUrl("Assalam o Alaikum! I need help with my admission at HesoDevix Academy.")} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 rounded-3xl bg-brand-ink p-5 text-white transition hover:shadow-[0_20px_60px_-15px_#25D366]">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#25D366]"><MessageCircle size={22} /></span>
            <span><span className="block text-sm text-white/65">Need help applying?</span><span className="block font-bold">WhatsApp {BRAND.whatsappDisplay}</span></span>
          </a>
        </aside>
      </div>
    </>
  );
}
