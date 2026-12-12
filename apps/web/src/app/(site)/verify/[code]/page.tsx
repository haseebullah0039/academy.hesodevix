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
  return (
    <section className="bg-brand-ivory pb-24 pt-32 sm:pt-36">
      <div className="container-x max-w-2xl">
        {r.status === "VALID" && c && (
          <article className="overflow-hidden rounded-[2rem] bg-white shadow-card ring-1 ring-brand-violet/10">
            <div className="flex items-center gap-4 bg-emerald-600 px-7 py-6 text-white">
              <ShieldCheck size={40} /><div><p className="text-xs font-semibold uppercase tracking-widest text-emerald-100">Verified by HesoDevix Academy</p><h1 className="display text-2xl sm:text-3xl">Authentic certificate</h1></div>
            </div>
            <div className="p-7 sm:p-9">
              <div className="flex flex-col gap-6 sm:flex-row">
                {c.photoUrl && /* eslint-disable-next-line @next/next/no-img-element */ <img src={c.photoUrl} alt={`Photograph of ${c.student}`} className="h-36 w-28 shrink-0 rounded-2xl object-cover ring-1 ring-brand-violet/10" />}
                <div>
                  <p className="text-sm text-brand-violet/55">This certifies that</p>
                  <h2 className="display mt-1 text-3xl">{c.student}</h2>
                  {c.fatherName && <p className="mt-1 text-brand-violet/65">S/O, D/O {c.fatherName}</p>}
                  <p className="mt-3 text-brand-violet/75">completed <b className="text-brand-ink">{c.course}</b>.</p>
                </div>
              </div>
              <dl className="mt-8 grid gap-4 sm:grid-cols-2">
                {([[GraduationCap, "Course", c.course], [Clock, "Duration", c.duration], [Users, "Batch", c.batch], [CalendarDays, "Issued on", date(c.issuedAt)], [IdCard, "CNIC", c.maskedCnic], [BadgeCheck, "Certificate ID", c.code]] as const)
                  .filter(([, , v]) => v).map(([I, k, v]) => (
                    <div key={k} className="flex items-start gap-3 rounded-2xl bg-brand-ivory px-4 py-3"><I size={18} className="mt-0.5 text-brand-purple" /><div><dt className="text-xs uppercase tracking-wide text-brand-violet/50">{k}</dt><dd className={`font-semibold ${k === "Certificate ID" ? "font-mono text-sm" : ""}`}>{v}</dd></div></div>))}
              </dl>
              <p className="mt-6 text-xs leading-relaxed text-brand-violet/50">This result comes directly from the HesoDevix Academy records. Photograph, parent name and masked CNIC are shown only because the student consented to public verification.</p>
            </div>
          </article>
        )}
        {r.status === "REVOKED" && (
          <article className="rounded-[2rem] border-2 border-red-200 bg-white p-8 text-center shadow-card sm:p-10" role="alert">
            <ShieldAlert className="mx-auto text-red-600" size={52} />
            <h1 className="display mt-4 text-3xl text-red-700">This certificate has been revoked</h1>
            <p className="mt-3 text-brand-violet/70">Certificate <span className="font-mono">{c?.code}</span> is <b>no longer valid</b>{c?.revokedAt ? ` (revoked on ${date(c.revokedAt)})` : ""}. Do not rely on it. Contact HesoDevix Academy if you need more information.</p>
          </article>
        )}
        {r.status === "NOT_FOUND" && (
          <article className="rounded-[2rem] border-2 border-amber-200 bg-white p-8 text-center shadow-card sm:p-10" role="alert">
            <AlertTriangle className="mx-auto text-amber-500" size={52} />
            <h1 className="display mt-4 text-3xl">Certificate not recognised</h1>
            <p className="mt-3 text-brand-violet/70">We have no certificate with the ID <span className="font-mono break-all">{code}</span>. Check the ID for typing mistakes. If it is correct, this document may not be genuine.</p>
          </article>
        )}
        {r.status === "ERROR" && (
          <article className="rounded-[2rem] border border-brand-violet/10 bg-white p-8 text-center shadow-card" role="alert">
            <AlertTriangle className="mx-auto text-amber-500" size={48} /><h1 className="display mt-4 text-2xl">Verification is temporarily unavailable</h1><p className="mt-3 text-brand-violet/70">We could not reach the verification service. Please try again in a moment. This is not a statement about the certificate.</p>
          </article>
        )}
        <div className="mt-8 flex flex-wrap justify-center gap-3"><Link href="/verify" className="btn-ghost">Verify another certificate</Link><Link href="/" className="btn-primary">Visit HesoDevix Academy</Link></div>
      </div>
    </section>
  );
}
