import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, BadgeCheck, CalendarDays, Clock, GraduationCap, IdCard, ShieldAlert, ShieldCheck, Users } from "lucide-react";

export const metadata: Metadata = { title: "Certificate Verification | HesoDevix Academy", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

type Result = { status: "VALID" | "REVOKED" | "NOT_FOUND"; certificate?: { code: string; student?: string; course?: string; duration?: string | null; batch?: string | null; issuedAt?: string; revokedAt?: string;
  fatherName?: string | null; maskedCnic?: string | null; photoUrl?: string | null } };

/** Always asks the backend, never cached — a revoked certificate must stop verifying immediately. */
async function check(code: string): Promise<Result | { status: "ERROR" }> {
  try {
    const r = await fetch(`${process.env.API_URL || "http://localhost:4000"}/api/public/certificates/${encodeURIComponent(code)}`, { cache: "no-store" });
    if (r.status === 404) return { status: "NOT_FOUND" };
    if (r.status === 429 || !r.ok) return { status: "ERROR" };
    return (await r.json()) as Result;
  } catch { return { status: "ERROR" }; }
}
const date = (d?: string) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "");

export default async function Verify({ params }: { params: Promise<{ code: string }> }) {
  const code = decodeURIComponent((await params).code).slice(0, 60);
  const r = await check(code);
  const c = "certificate" in r ? r.certificate : undefined;
  const shell = (tone: string, glow: string, body: React.ReactNode) => (
    <section className={`relative isolate min-h-screen overflow-hidden bg-brand-ink pb-24 pt-32 sm:pt-40 ${tone}`}>
      <div aria-hidden className="absolute inset-0 -z-10" style={{ background: `radial-gradient(circle at 50% 0%, ${glow}, transparent 55%)` }} />
      <div aria-hidden className="absolute inset-0 -z-10 opacity-[.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px]" />
      <div className="container-x max-w-2xl">{body}
        <div className="mt-8 flex flex-wrap justify-center gap-3"><Link href="/verify" className="btn-ghost-dark">Verify another certificate</Link><Link href="/" className="btn-primary">Visit HesoDevix Academy</Link></div>
      </div>
    </section>);
  if (r.status === "VALID" && c) return shell("", "rgba(16,185,129,.35)", (
    <article className="overflow-hidden rounded-[2rem] bg-white shadow-[0_30px_80px_-20px_rgba(0,0,0,.6)]">
      <div className="relative overflow-hidden bg-gradient-to-br from-emerald-500 to-emerald-700 px-7 py-8 text-center text-white">
        <ShieldCheck aria-hidden size={160} className="absolute -right-6 -top-6 text-white/10" />
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-emerald-600 shadow-lg"><ShieldCheck size={34} /></span>
        <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-emerald-100">Verified by HesoDevix Academy</p>
        <h1 className="display mt-1 text-3xl sm:text-4xl">Authentic certificate</h1>
      </div>
      <div className="relative p-7 sm:p-9">
        <div aria-hidden className="absolute inset-3 rounded-[1.5rem] border border-dashed border-brand-orange/40" />
        <div className="relative flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
          {c.photoUrl && /* eslint-disable-next-line @next/next/no-img-element */ <img src={c.photoUrl} alt={`Photograph of ${c.student}`} className="h-36 w-28 shrink-0 rounded-2xl object-cover ring-4 ring-brand-orange/30" />}
          <div>
            <p className="text-sm text-brand-violet/55">This certifies that</p>
            <h2 className="display mt-1 text-3xl sm:text-4xl">{c.student}</h2>
            {c.fatherName && <p className="mt-1 text-brand-violet/65">S/O, D/O {c.fatherName}</p>}
            <p className="mt-3 text-brand-violet/75">successfully completed <b className="text-brand-ink">{c.course}</b>.</p>
          </div>
        </div>
        <dl className="relative mt-8 grid gap-3 sm:grid-cols-2">
          {([[GraduationCap, "Course", c.course], [Clock, "Duration", c.duration], [Users, "Batch", c.batch], [CalendarDays, "Issued on", date(c.issuedAt)], [IdCard, "CNIC", c.maskedCnic], [BadgeCheck, "Certificate ID", c.code]] as const)
            .filter(([, , v]) => v).map(([I, k, v]) => (
              <div key={k} className="flex items-start gap-3 rounded-2xl bg-brand-ivory px-4 py-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-ink text-brand-orange"><I size={17} /></span><div className="min-w-0"><dt className="text-xs uppercase tracking-wide text-brand-violet/50">{k}</dt><dd className={`break-words font-semibold ${k === "Certificate ID" ? "font-mono text-sm" : ""}`}>{v}</dd></div></div>))}
        </dl>
        <p className="relative mt-6 text-xs leading-relaxed text-brand-violet/50">This result comes directly from the HesoDevix Academy records. Photograph, parent name and masked CNIC are shown only because the student consented to public verification.</p>
      </div>
    </article>));
  if (r.status === "REVOKED") return shell("", "rgba(239,68,68,.35)", (
    <article className="rounded-[2rem] bg-white p-8 text-center shadow-[0_30px_80px_-20px_rgba(0,0,0,.6)] sm:p-10" role="alert">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-600"><ShieldAlert size={34} /></span>
      <h1 className="display mt-5 text-3xl text-red-700">This certificate has been revoked</h1>
      <p className="mt-3 text-brand-violet/70">Certificate <span className="font-mono">{c?.code}</span> is <b>no longer valid</b>{c?.revokedAt ? ` (revoked on ${date(c.revokedAt)})` : ""}. Do not rely on it. Contact HesoDevix Academy if you need more information.</p>
    </article>));
  if (r.status === "NOT_FOUND") return shell("", "rgba(250,176,20,.3)", (
    <article className="rounded-[2rem] bg-white p-8 text-center shadow-[0_30px_80px_-20px_rgba(0,0,0,.6)] sm:p-10" role="alert">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-600"><AlertTriangle size={34} /></span>
      <h1 className="display mt-5 text-3xl">Certificate not recognised</h1>
      <p className="mt-3 text-brand-violet/70">We have no certificate with the ID <span className="font-mono break-all">{code}</span>. Check the ID for typing mistakes. If it is correct, this document may not be genuine.</p>
    </article>));
  return shell("", "rgba(125,64,216,.4)", (
    <article className="rounded-[2rem] bg-white p-8 text-center shadow-[0_30px_80px_-20px_rgba(0,0,0,.6)]" role="alert">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-600"><AlertTriangle size={34} /></span><h1 className="display mt-5 text-2xl">Verification is temporarily unavailable</h1><p className="mt-3 text-brand-violet/70">We could not reach the verification service. Please try again in a moment. This is not a statement about the certificate.</p>
    </article>));
}
