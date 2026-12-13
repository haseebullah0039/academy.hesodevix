"use client";
import { useState } from "react";
import { CheckCircle2, Eye, XCircle, X } from "lucide-react";
import { get, post } from "@/lib/api";
import { Alert } from "@/components/ui/Form";
import { Badge, Panel, PageTitle, Table, dt, useLoad } from "@/components/dash/ui";

type Row = { id: string; studentCode: string; fullName: string; fatherName: string; cnic: string; email: string; phone: string; gender: string; dateOfBirth: string; registeredAt: string; status: string; reviewedAt?: string; rejectionReason?: string };
const TABS = [["PENDING", "Pending Students"], ["APPROVED", "Approved Students"], ["REJECTED", "Rejected Students"]] as const;
const dob = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (<div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <button aria-label="Close" className="absolute inset-0 bg-black/50" onClick={onClose} />
    <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
      <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-bold">{title}</h2><button onClick={onClose} aria-label="Close" className="rounded-full p-1 hover:bg-brand-violet/10"><X size={18} /></button></div>{children}</div></div>);
}

export default function StudentVerification() {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("PENDING"); const [q, setQ] = useState("");
  const list = useLoad(`/admin/student-verification?${new URLSearchParams({ status: tab, ...(q ? { q } : {}) })}`);
  const counts = useLoad("/admin/student-verification/counts");
  const [detail, setDetail] = useState<any>(null); const [confirm, setConfirm] = useState<{ row: Row; kind: "approve" | "reject" } | null>(null);
  const [reason, setReason] = useState(""); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const reload = () => { list.reload(); counts.reload(); };
  const open = async (r: Row) => { try { setDetail((await get(`/admin/student-verification/${r.id}`)).item); } catch (e: any) { setErr(e.message); } };
  const act = async () => {
    if (!confirm) return; setBusy(true); setErr("");
    try { await post(`/admin/student-verification/${confirm.row.id}/${confirm.kind}`, confirm.kind === "reject" ? { reason } : {}); setConfirm(null); setReason(""); setDetail(null); reload(); }
    catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };
  const actions = (r: Row) => (<div className="flex items-center gap-1.5">
    <button onClick={() => open(r)} className="inline-flex items-center gap-1 rounded-lg border border-brand-violet/15 px-2.5 py-1.5 text-xs font-semibold hover:bg-brand-violet/5"><Eye size={14} />View</button>
    {r.status === "PENDING" && <>
      <button onClick={() => { setErr(""); setConfirm({ row: r, kind: "approve" }); }} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"><CheckCircle2 size={14} />Approve</button>
      <button onClick={() => { setErr(""); setReason(""); setConfirm({ row: r, kind: "reject" }); }} className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"><XCircle size={14} />Reject</button></>}</div>);
  return (<>
    <PageTitle title="Student Account Verification" sub="Review new student registrations. Students get Student Portal access only after approval." />
    {err && !confirm && <div className="mb-4"><Alert>{err}</Alert></div>}
    <div className="mb-4 flex flex-wrap items-center gap-2">
      {TABS.map(([k, label]) => (<button key={k} onClick={() => setTab(k)} aria-pressed={tab === k} className={`rounded-full border px-4 py-2 text-sm font-semibold ${tab === k ? "border-brand-ink bg-brand-ink text-white" : "border-brand-violet/15 bg-white text-brand-violet/70"}`}>{label} <span className="opacity-60">{counts.data?.[k] ?? 0}</span></button>))}
      <input className="input ml-auto max-w-xs" placeholder="Search name, email or CNIC" value={q} onChange={(e) => setQ(e.target.value)} />
    </div>
    <Panel className="!p-0 overflow-x-auto">
      <Table rows={list.data?.items} empty={`No ${tab.toLowerCase()} students`} cols={[
        { h: "Student", c: (r: Row) => <div><p className="font-semibold">{r.fullName}</p><p className="text-xs text-brand-violet/50">{r.studentCode}</p></div> },
        { h: "Father's name", c: (r: Row) => r.fatherName }, { h: "CNIC", c: (r: Row) => <span className="font-mono text-xs">{r.cnic}</span> },
        { h: "Email", c: (r: Row) => r.email }, { h: "Mobile", c: (r: Row) => r.phone }, { h: "Gender", c: (r: Row) => r.gender },
        { h: "Date of birth", c: (r: Row) => dob(r.dateOfBirth) }, { h: "Registered", c: (r: Row) => dt(r.registeredAt) },
        { h: "Status", c: (r: Row) => <Badge v={r.status} /> }, { h: "Actions", c: actions }]} />
    </Panel>

    {detail && !confirm && <Modal title="Student registration details" onClose={() => setDetail(null)}>
      <dl className="grid gap-3 text-sm sm:grid-cols-2">{([["Registration ID", detail.studentCode], ["Status", detail.status], ["Full name", detail.fullName], ["Father's name", detail.fatherName], ["CNIC", detail.cnic], ["Mobile", detail.phone], ["Email", detail.email], ["Gender", detail.gender],
        ["Date of birth", dob(detail.dateOfBirth)], ["Registered", dt(detail.registeredAt)], ["Reviewed by", detail.reviewedBy ?? "—"], ["Reviewed on", detail.reviewedAt ? dt(detail.reviewedAt) : "—"]] as const).map(([k, v]) => (
        <div key={k} className="rounded-xl bg-brand-ivory px-3 py-2"><dt className="text-xs uppercase tracking-wide text-brand-violet/50">{k}</dt><dd className="break-words font-semibold">{v}</dd></div>))}</dl>
      {detail.rejectionReason && <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-800"><b>Rejection reason:</b> {detail.rejectionReason}</p>}
      {detail.status === "PENDING" && <div className="mt-5 flex gap-2"><button className="btn-primary flex-1" onClick={() => { setErr(""); setConfirm({ row: detail, kind: "approve" }); }}>Approve</button><button className="btn-ghost flex-1" onClick={() => { setErr(""); setReason(""); setConfirm({ row: detail, kind: "reject" }); }}>Reject</button></div>}
    </Modal>}

    {confirm && <Modal title={confirm.kind === "approve" ? "Approve this student?" : "Reject this registration?"} onClose={() => setConfirm(null)}>
      <p className="text-sm text-brand-violet/75">{confirm.kind === "approve" ? <>Approving <b>{confirm.row.fullName}</b> activates their Student Portal access immediately.</> : <>Rejecting <b>{confirm.row.fullName}</b> blocks Student Portal access.</>}</p>
      {confirm.kind === "reject" && <div className="mt-4"><label className="label">Rejection reason (optional)</label><textarea className="input" rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Shown to the student" /></div>}
      {err && <div className="mt-3"><Alert>{err}</Alert></div>}
      <div className="mt-5 flex gap-2"><button className={confirm.kind === "approve" ? "btn-primary flex-1" : "flex-1 rounded-full bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-700"} disabled={busy} onClick={act}>{busy ? "Saving…" : confirm.kind === "approve" ? "Yes, approve" : "Yes, reject"}</button><button className="btn-ghost flex-1" onClick={() => setConfirm(null)}>Cancel</button></div>
    </Modal>}
  </>);
}
