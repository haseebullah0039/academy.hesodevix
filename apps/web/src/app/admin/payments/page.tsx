"use client";
import { useState } from "react";
import { post, put } from "@/lib/api";
import { AutoForm } from "@/components/admin/AutoForm";
import { Badge, Panel, PageTitle, Table, dt, money, useLoad } from "@/components/dash/ui";

export default function AdminPayments() {
  const [status, setStatus] = useState("PENDING"); const { data, reload } = useLoad(`/admin/payments${status ? `?status=${status}` : ""}`); const methods = useLoad("/admin/payment-methods");
  const review = async (id: string, s: string) => { const adminNote = s === "REJECTED" ? prompt("Reason (shown to student)?") ?? undefined : undefined; try { await post(`/admin/payments/${id}/review`, { status: s, adminNote }); reload(); } catch (e: any) { alert(e.message); } };
  return (<><PageTitle title="Payments" action={<select className="input" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All</option>{["PENDING", "VERIFIED", "REJECTED", "REFUND_REQUESTED", "REFUNDED"].map((s) => <option key={s}>{s}</option>)}</select>} />
    <Table rows={data?.items} empty="No payments in this state" cols={[{ h: "Student", c: (p) => p.user.fullName }, { h: "Course", c: (p) => p.enrollment.course.title }, { h: "Amount", c: (p) => money(p.amountCents, p.currency) }, { h: "Method", c: (p) => p.method.label },
      { h: "Ref", c: (p) => p.transactionRef ?? "—" }, { h: "Date", c: (p) => dt(p.createdAt) }, { h: "Status", c: (p) => <Badge v={p.status} /> },
      { h: "", c: (p) => (<div className="flex flex-wrap gap-3 text-sm font-semibold">{p.proofKey && <a className="text-brand-purple" target="_blank" rel="noreferrer" href={`/api/admin/payments/${p.id}/proof`}>Proof</a>}
        {p.status === "PENDING" && <><button className="text-emerald-700" onClick={() => review(p.id, "VERIFIED")}>Verify</button><button className="text-red-600" onClick={() => review(p.id, "REJECTED")}>Reject</button></>}
        {["VERIFIED", "REFUND_REQUESTED"].includes(p.status) && <button className="text-amber-700" onClick={() => confirm("Mark as refunded? The enrollment will be cancelled.") && review(p.id, "REFUNDED")}>Refund</button>}</div>) }]} />
    <h2 className="mb-3 mt-10 text-xl font-bold">Payment methods</h2><p className="mb-4 text-sm text-brand-violet/60">Enter your real account details here. Nothing is hardcoded in the application.</p>
    <div className="grid gap-5 lg:grid-cols-2">{methods.data?.items.map((m: any) => (<Panel key={m.id}><AutoForm reset={false} cta={`Save ${m.label}`} onDone={methods.reload} submit={(v) => put(`/admin/payment-methods/${m.code}`, v)} fields={[
      { name: "label", label: "Label", def: m.label, required: true }, { name: "isActive", label: "Active (visible to students)", type: "checkbox", def: m.isActive },
      { name: "instructions", label: "Instructions (account title, number, steps)", type: "textarea", def: m.instructions, required: true }]} /></Panel>))}
      <Panel><h3 className="mb-3 font-semibold">Add another method</h3><AutoForm cta="Add" onDone={methods.reload} submit={(v) => put(`/admin/payment-methods/${String(v.code).toLowerCase()}`, { label: v.label, instructions: v.instructions, isActive: v.isActive })} fields={[{ name: "code", label: "Code (e.g. sadapay)", required: true }, { name: "label", label: "Label", required: true }, { name: "isActive", label: "Active", type: "checkbox" }, { name: "instructions", label: "Instructions", type: "textarea", required: true }]} /></Panel></div></>);
}
