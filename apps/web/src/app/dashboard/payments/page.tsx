"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { upload, post } from "@/lib/api";
import { Alert, Field, useSubmit } from "@/components/ui/Form";
import { Badge, Panel, PageTitle, Table, dt, money, useLoad } from "@/components/dash/ui";

function Pay({ enrollment }: { enrollment: string }) {
  const methods = useLoad("/me/payment-methods"); const { reload } = useLoad("/me/payments");
  const [ok, setOk] = useState(false); const [sel, setSel] = useState("");
  const s = useSubmit(async (f: FormData) => { await upload("/me/payments", f); setOk(true); reload(); });
  const m = methods.data?.items.find((x: any) => x.id === sel);
  if (ok) return <Alert kind="ok">Payment submitted. The academy will verify it and activate your course.</Alert>;
  return (<Panel><h2 className="font-semibold">Submit payment for your enrollment</h2>
    {methods.data && !methods.data.items.length && <p className="mt-3 text-sm text-amber-700">No payment methods are available right now. Please contact contact@hesodevixstudio.com.</p>}
    <form className="mt-4 space-y-4" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); f.set("enrollmentId", enrollment); s.run(f); }}>
      {s.error && <Alert>{s.error}</Alert>}
      <Field label="Payment method"><select name="methodId" required className="input" value={sel} onChange={(e) => setSel(e.target.value)}><option value="">Select…</option>{methods.data?.items.map((x: any) => <option key={x.id} value={x.id}>{x.label}</option>)}</select></Field>
      {m && <div className="whitespace-pre-line rounded-xl bg-brand-purple/5 p-4 text-sm">{m.instructions}</div>}
      <Field label="Transaction ID / reference"><input name="transactionRef" className="input" /></Field>
      <Field label="Payment proof (image or PDF)"><input type="file" name="proof" accept="image/png,image/jpeg,application/pdf" className="text-sm" /></Field>
      <button className="btn-purple" disabled={s.pending}>{s.pending ? "Submitting…" : "Submit payment"}</button></form></Panel>);
}
function Inner() {
  const enrollment = useSearchParams().get("enrollment"); const { data, reload } = useLoad("/me/payments");
  return (<><PageTitle title="Payments" />{enrollment && <div className="mb-8"><Pay enrollment={enrollment} /></div>}
    <Table rows={data?.items} empty="No payments yet" cols={[{ h: "Course", c: (p) => p.enrollment.course.title }, { h: "Amount", c: (p) => money(p.amountCents, p.currency) }, { h: "Method", c: (p) => p.method.label },
      { h: "Date", c: (p) => dt(p.createdAt) }, { h: "Status", c: (p) => <Badge v={p.status} /> }, { h: "Note", c: (p) => p.adminNote ?? "" },
      { h: "", c: (p) => p.status === "VERIFIED" ? <button className="text-sm font-semibold text-brand-purple" onClick={async () => { const reason = prompt("Reason for refund request?"); if (reason && reason.length >= 5) { await post(`/me/payments/${p.id}/refund-request`, { reason }); reload(); } }}>Request refund</button> : null }]} /></>);
}
export default function Payments() { return <Suspense><Inner /></Suspense>; }
