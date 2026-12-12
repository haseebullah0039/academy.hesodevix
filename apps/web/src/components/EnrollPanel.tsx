"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { post } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Alert, useSubmit } from "./ui/Form";

export function EnrollPanel({ courseId, mode, free, batches, slug }: { courseId: string; mode: string; free: boolean; batches: any[]; slug: string }) {
  const { user, loading } = useAuth(); const router = useRouter();
  const [pick, setPick] = useState(mode === "PHYSICAL" ? "PHYSICAL" : "ONLINE");
  const [batchId, setBatchId] = useState("");
  const s = useSubmit(async () => {
    const r = await post("/me/enroll", { courseId, mode: pick, batchId: batchId || undefined });
    router.push(r.requiresPayment ? `/dashboard/payments?enrollment=${r.enrollment.id}` : "/dashboard/courses");
  });
  if (loading) return <div className="mt-6 h-12 animate-pulse rounded-xl bg-brand-violet/10" />;
  if (!user) return (<div className="mt-6 space-y-3"><Link href={`/admissions/apply?course=${slug}`} className="btn-primary w-full">Apply for Admission</Link>
    <p className="text-center text-xs text-brand-violet/55">No account needed. Already admitted? <Link className="font-semibold text-brand-purple" href={`/login?next=/courses/${slug}`}>Student login</Link></p></div>);
  if (user.role !== "STUDENT") return <p className="mt-6 text-sm text-brand-violet/60">Staff accounts cannot enroll in courses.</p>;
  const physical = batches.filter((b) => b.mode !== "ONLINE");
  return (
    <form onSubmit={(e) => { e.preventDefault(); s.run(undefined as never); }} className="mt-6 space-y-4">
      {mode === "HYBRID" && (<div><label className="label">Learning preference</label><select className="input" value={pick} onChange={(e) => setPick(e.target.value)}><option value="ONLINE">Online</option><option value="PHYSICAL">Physical classes</option></select></div>)}
      {pick === "PHYSICAL" && physical.length > 0 && (<div><label className="label">Batch</label><select required className="input" value={batchId} onChange={(e) => setBatchId(e.target.value)}>
        <option value="">Select a batch</option>{physical.map((b) => <option key={b.id} value={b.id}>{b.name} — starts {new Date(b.startDate).toLocaleDateString()}</option>)}</select></div>)}
      {s.error && <Alert>{s.error}</Alert>}
      <button className="btn-primary w-full" disabled={s.pending}>{s.pending ? "Submitting…" : free ? "Enroll for free" : "Apply for enrollment"}</button>
    </form>
  );
}
