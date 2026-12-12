import type { Metadata } from "next";
import { QrCode, ScanSearch, ShieldCheck } from "lucide-react";
import { VerifyForm } from "@/components/verify/VerifyForm";

export const metadata: Metadata = {
  title: "Verify Certificate | HesoDevix Academy",
  description: "Verify a HesoDevix Academy certificate online. Enter the certificate ID or scan the QR code printed on the certificate to confirm it is genuine.",
  alternates: { canonical: "/verify" },
};

export default function VerifyIndex() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-brand-ink pb-16 pt-32 text-center text-white sm:pt-36">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_85%_0%,rgba(125,64,216,.38),transparent_60%),radial-gradient(40%_50%_at_0%_100%,rgba(250,176,20,.12),transparent_70%)]" />
        <div className="container-x">
          <p className="eyebrow justify-center !text-brand-orange">Certificate verification</p>
          <h1 className="display mx-auto mt-4 max-w-3xl text-4xl leading-[1.08] sm:text-6xl">Verify a HesoDevix Academy certificate.</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-white/70">Employers, clients and institutions can confirm that a certificate is genuine in seconds. Every certificate carries a unique ID and QR code that is checked against our records.</p>
        </div>
      </section>
      <section className="container-x -mt-8 pb-20">
        <div className="relative z-10 mx-auto max-w-2xl rounded-[2rem] border border-brand-violet/10 bg-white p-6 shadow-card sm:p-10"><VerifyForm /></div>
        <ol className="mx-auto mt-14 grid max-w-4xl gap-5 sm:grid-cols-3">
          {[[ScanSearch, "Find the ID", "Look for the Certificate ID printed at the bottom of the certificate."], [QrCode, "Enter or scan", "Type the ID above, or scan the QR code with your phone camera."], [ShieldCheck, "See the result", "We show whether it is valid, revoked or not recognised."]].map(([I, t, d], n) => {
            const Icon = I as typeof QrCode;
            return (<li key={t as string} className="rounded-2xl border border-brand-violet/10 bg-white p-6"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-purple/10 text-brand-purple"><Icon size={20} /></span><h2 className="mt-4 font-semibold">{n + 1}. {t as string}</h2><p className="mt-1.5 text-sm leading-relaxed text-brand-violet/65">{d as string}</p></li>);
          })}
        </ol>
        <p className="mx-auto mt-10 max-w-2xl text-center text-sm text-brand-violet/55">For privacy, personal details such as a student&apos;s photo are shown only when the student has given consent, and identity numbers are never shown in full.</p>
      </section>
    </>
  );
}
