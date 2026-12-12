import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { ADMISSION_STEPS as steps } from "@/lib/content";
export const metadata: Metadata = { title: "Admissions", description: "How to enroll at HesoDevix Academy: register, choose a course, apply, pay (if required) and start learning.", alternates: { canonical: "/admissions" } };
export default function Admissions() {
  return (<><PageHero eyebrow="Admissions" title="Enrolling is simple.">Five steps from sign-up to your first class.</PageHero>
    <div className="container-x max-w-3xl py-14"><ol className="space-y-5">{steps.map(([t, d], i) => (<li key={t} className="card flex gap-5 p-6"><span className="text-3xl font-extrabold text-brand-orange">{i + 1}</span><div><h2 className="font-semibold">{t}</h2><p className="mt-1 text-brand-violet/70">{d}</p></div></li>))}</ol>
      <div className="mt-10 flex gap-3"><Link href="/admissions/apply" className="btn-primary">Apply for Admission</Link><Link href="/courses" className="btn-ghost">Browse courses</Link></div></div></>);
}
