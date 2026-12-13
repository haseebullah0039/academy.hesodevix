import type { Metadata } from "next";
import { BadgeCheck, Building2, Lock, QrCode, ScanSearch, ShieldCheck } from "lucide-react";
import { VerifyForm } from "@/components/verify/VerifyForm";
import { Reveal } from "@/components/ui/Reveal";
import { BRAND, SITE_URL } from "@/lib/brand";

const TITLE = "Verify Certificate Online — HesoDevix Academy Certificate Check";
const DESC = "Verify a HesoDevix Academy certificate online in seconds. Enter the unique certificate ID or scan the QR code to confirm the certificate is genuine, valid and issued by the academy in Chakdara, Lower Dir.";
export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: "/verify" },
  openGraph: { title: TITLE, description: DESC, url: "/verify", type: "website" },
};

const STEPS = [
  { icon: ScanSearch, t: "Find the ID", d: "Look for the Certificate ID printed at the bottom of the certificate." },
  { icon: QrCode, t: "Enter or scan", d: "Type the ID above, or scan the QR code with your phone camera." },
  { icon: ShieldCheck, t: "See the result", d: "We show whether it is valid, revoked or not recognised." },
];
const FAQ = [
  { q: "How do I verify a HesoDevix Academy certificate?", a: "Enter the Certificate ID printed on the certificate, or scan its QR code. The result is checked live against the academy's records." },
  { q: "What does a revoked certificate mean?", a: "A revoked certificate was withdrawn by the academy and is no longer valid. The verification page will clearly say so." },
  { q: "What if my certificate is not recognised?", a: "Check the ID for typing mistakes. If it is still not found, contact the academy on WhatsApp so we can look into it." },
  { q: "Is student information shown publicly?", a: "Only what the student consented to. Identity numbers are never shown in full." },
];

export default function VerifyIndex() {
  const ld = [
    { "@context": "https://schema.org", "@type": "WebPage", name: TITLE, url: `${SITE_URL}/verify`, description: DESC, isPartOf: { "@type": "WebSite", name: BRAND.academy, url: SITE_URL } },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <section className="relative isolate overflow-hidden bg-brand-ink pb-28 pt-32 text-center text-white sm:pb-32 sm:pt-40">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_85%_10%,rgba(125,64,216,.5),transparent_50%),radial-gradient(circle_at_5%_100%,rgba(250,176,20,.16),transparent_45%)]" />
        <div aria-hidden className="absolute inset-0 -z-10 opacity-[.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px]" />
        <div className="container-x">
          <Reveal>
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-brand-orange backdrop-blur"><BadgeCheck size={32} /></span>
            <p className="eyebrow mt-6 justify-center !text-brand-orange">Certificate verification</p>
            <h1 className="display mx-auto mt-4 max-w-4xl text-4xl leading-[1.05] sm:text-6xl">Verify a HesoDevix Academy <em className="font-normal text-brand-orange">certificate.</em></h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/75">Employers, clients and institutions can confirm a certificate is genuine in seconds. Every certificate carries a unique ID and QR code checked against our live records.</p>
          </Reveal>
        </div>
      </section>

      <section className="container-x -mt-16 pb-20">
        <div className="relative z-10 mx-auto max-w-2xl rounded-[2rem] border border-brand-violet/10 bg-white p-6 shadow-[0_30px_80px_-20px_rgba(18,12,36,.35)] sm:p-10">
          <h2 className="display mb-1 text-center text-2xl">Check a certificate</h2>
          <p className="mb-6 text-center text-sm text-brand-violet/60">Enter the ID or scan the QR code.</p>
          <VerifyForm />
        </div>
        <ul className="mx-auto mt-6 flex max-w-2xl flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-brand-violet/60">
          <li className="flex items-center gap-2"><Lock size={14} className="text-brand-purple" />Private &amp; consent-based</li>
          <li className="flex items-center gap-2"><ShieldCheck size={14} className="text-brand-purple" />Checked live, never cached</li>
          <li className="flex items-center gap-2"><Building2 size={14} className="text-brand-purple" />Issued from Chakdara, Lower Dir</li>
        </ul>

        <ol className="mx-auto mt-16 grid max-w-5xl gap-5 sm:grid-cols-3">
          {STEPS.map((s, n) => (
            <Reveal key={s.t} delay={n * 0.07}>
              <li className="relative h-full overflow-hidden rounded-3xl border border-brand-violet/10 bg-white p-6 transition hover:-translate-y-1 hover:shadow-glow">
                <span aria-hidden className="absolute right-4 top-2 font-display text-6xl font-semibold leading-none text-brand-purple/10">{n + 1}</span>
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-ink text-brand-orange"><s.icon size={22} /></span>
                <h2 className="mt-5 text-lg font-bold">{s.t}</h2><p className="mt-1.5 text-sm leading-relaxed text-brand-violet/65">{s.d}</p>
              </li>
            </Reveal>))}
        </ol>

        <div className="mx-auto mt-20 max-w-3xl">
          <Reveal className="text-center"><p className="eyebrow justify-center">Questions</p><h2 className="display mt-3 text-3xl sm:text-4xl">About certificate verification</h2></Reveal>
          <div className="mt-8 space-y-3">{FAQ.map((f) => (
            <details key={f.q} className="group rounded-2xl border border-brand-violet/10 bg-white px-5 py-4 open:shadow-card">
              <summary className="cursor-pointer list-none font-semibold marker:hidden">{f.q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-brand-violet/70">{f.a}</p>
            </details>))}</div>
        </div>
        <p className="mx-auto mt-10 max-w-2xl text-center text-sm text-brand-violet/55">For privacy, personal details such as a student&apos;s photo are shown only when the student has given consent, and identity numbers are never shown in full.</p>
      </section>
    </>
  );
}
