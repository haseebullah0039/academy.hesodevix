"use client";
import { useRef, useState } from "react";
import { Download, Eye, Printer, RefreshCw, ShieldOff, X } from "lucide-react";
import { post, upload } from "@/lib/api";
import { Alert, Field, useSubmit } from "@/components/ui/Form";
import { Badge, PageTitle, Panel, Table, dt, useLoad } from "@/components/dash/ui";

type Cand = { enrollmentId: string; status: string; student: string; studentCode?: string; suggestedFatherName: string; suggestedCnic?: string; course: string; duration: string; batch: string };

export default function CertificatesAdmin() {
  const cands = useLoad<{ items: Cand[] }>("/admin/certificates/candidates");
  const [status, setStatus] = useState(""); const [q, setQ] = useState("");
  const list = useLoad(`/admin/certificates?${new URLSearchParams({ ...(status ? { status } : {}), ...(q ? { q } : {}) })}`);
  const [sel, setSel] = useState<Cand | null>(null);
  const [preview, setPreview] = useState<{ id: string; code: string } | null>(null);
  const [design, setDesign] = useState<"classic" | "modern">("classic");
  const frame = useRef<HTMLIFrameElement>(null);
  const [notice, setNotice] = useState("");
  const reload = () => { list.reload(); cands.reload(); };

  const issue = useSubmit(async (el: HTMLFormElement) => {
    const f = new FormData(el); const cnic = String(f.get("cnic") ?? "").trim(); const photo = f.get("photo") as File | null;
    const r = await post("/admin/certificates/issue", { enrollmentId: f.get("enrollmentId"), fatherName: f.get("fatherName"), ...(cnic ? { cnic } : {}), publicConsent: f.get("publicConsent") === "on", durationText: String(f.get("durationText") ?? "") || undefined });
    if (photo && photo.size) { const fd = new FormData(); fd.append("file", photo); await upload(`/admin/certificates/${r.item.id}/photo`, fd); }
    el.reset(); setSel(null); reload(); setPreview({ id: r.item.id, code: r.item.code }); setNotice(`Certificate ${r.item.code} issued.`);
  });
  const src = (id: string, extra = "") => `/api/admin/certificates/${id}/pdf?design=${design}${extra}`;

  return (<>
    <PageTitle title="Certificates" sub="Issue, preview, print and revoke verifiable certificates. Only real enrolled students appear below." />
    {notice && <div className="mb-4"><Alert kind="ok">{notice}</Alert></div>}

    <Panel className="mb-6">
      <h2 className="mb-4 font-semibold">Issue a certificate</h2>
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); setNotice(""); issue.run(e.currentTarget); }}>
        {issue.error && <div className="sm:col-span-2"><Alert>{issue.error}{Object.entries(issue.fields).map(([k, v]) => ` — ${k}: ${v[0]}`).join("")}</Alert></div>}
        <div className="sm:col-span-2"><Field label="Enrolled student & course *">
          <select name="enrollmentId" required className="input" onChange={(e) => setSel(cands.data?.items.find((c) => c.enrollmentId === e.target.value) ?? null)} defaultValue="">
            <option value="" disabled>{cands.data?.items.length ? "Select a student…" : "No eligible enrollments"}</option>
            {cands.data?.items.map((c) => <option key={c.enrollmentId} value={c.enrollmentId}>{c.student}{c.studentCode ? ` (${c.studentCode})` : ""} — {c.course}{c.status === "COMPLETED" ? " ✓ completed" : ` [${c.status.toLowerCase()}]`}</option>)}
          </select></Field></div>
        <Field label="Father name *"><input key={sel?.enrollmentId} name="fatherName" required minLength={2} maxLength={100} className="input" defaultValue={sel?.suggestedFatherName} /></Field>
        <Field label="CNIC (13 digits, restricted to staff)"><input key={sel?.enrollmentId} name="cnic" inputMode="numeric" placeholder="17301-1234567-9" className="input" autoComplete="off" defaultValue={sel?.suggestedCnic} /></Field>
        <Field label="Course duration"><input key={sel?.enrollmentId} name="durationText" className="input" placeholder="e.g. 12 weeks" defaultValue={sel?.duration} /></Field>
        <Field label="Student photograph (JPG / PNG / WebP)"><input name="photo" type="file" accept="image/png,image/jpeg,image/webp" className="input" /></Field>
        <label className="flex items-start gap-3 rounded-xl bg-brand-ivory p-4 text-sm sm:col-span-2"><input type="checkbox" name="publicConsent" className="mt-1" />
          <span><b>The student consents to public verification details.</b> If ticked, the public verify page may show the photograph, father name and a masked CNIC (last digit only). Leave unticked to show only name, course, dates and ID.</span></label>
        <div className="sm:col-span-2 text-xs text-brand-violet/55">Batch: {sel?.batch || "taken from the enrollment"}. The certificate ID and QR code are generated automatically and cannot be edited.</div>
        <div className="sm:col-span-2"><button className="btn-purple" disabled={issue.pending}>{issue.pending ? "Issuing…" : "Issue certificate"}</button></div>
      </form>
    </Panel>

    <div className="mb-3 flex flex-wrap gap-3">
      <input className="input max-w-xs" placeholder="Search name or ID" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search certificates" />
      <select className="input max-w-[11rem]" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status"><option value="">All statuses</option><option value="ISSUED">Issued</option><option value="REVOKED">Revoked</option></select>
    </div>
    <Table rows={list.data?.items} empty="No certificates issued yet" cols={[
      { h: "Certificate", c: (c) => <div><span className="font-mono text-xs">{c.code}</span><div className="text-xs text-brand-violet/50">{dt(c.issuedAt)}</div></div> },
      { h: "Student", c: (c) => <div><b>{c.student}</b><div className="text-xs text-brand-violet/50">{c.course}{c.batchName ? ` · ${c.batchName}` : ""}</div></div> },
      { h: "Privacy", c: (c) => <span className="text-xs">{c.maskedCnic ?? "no CNIC"} · {c.publicConsent ? "consent ✓" : "no consent"}{c.hasPhoto ? " · photo" : ""}</span> },
      { h: "Status", c: (c) => <div><Badge v={c.status} />{c.revokedReason && <div className="mt-1 text-xs text-brand-violet/50">{c.revokedReason}</div>}</div> },
      { h: "", c: (c) => (<div className="flex flex-wrap gap-3 text-sm font-semibold">
        <button className="flex items-center gap-1 text-brand-purple" onClick={() => setPreview({ id: c.id, code: c.code })}><Eye size={14} />Preview</button>
        <a className="flex items-center gap-1 text-brand-purple" href={src(c.id, "&download=true")}><Download size={14} />PDF</a>
        {c.status === "ISSUED" && <button className="flex items-center gap-1 text-red-600" onClick={async () => { const reason = prompt("Reason for revoking this certificate?"); if (reason && reason.trim().length >= 3) { await post(`/admin/certificates/${c.id}/revoke`, { reason }); reload(); } }}><ShieldOff size={14} />Revoke</button>}
        <button className="flex items-center gap-1 text-brand-violet" onClick={async () => { if (confirm("Reissue? The current certificate is revoked and a NEW ID and QR code are generated.")) { const r = await post(`/admin/certificates/${c.id}/reissue`); reload(); setPreview({ id: r.item.id, code: r.item.code }); } }}><RefreshCw size={14} />Reissue</button></div>) }]} />

    {preview && (
      <div className="fixed inset-0 z-[70] flex flex-col bg-brand-ink/80 p-3 backdrop-blur-sm sm:p-6" role="dialog" aria-modal="true" aria-label="Certificate preview">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-3 pb-3 text-white">
          <b className="font-mono text-sm">{preview.code}</b>
          <div className="flex rounded-full bg-white/10 p-1 text-sm">{(["classic", "modern"] as const).map((d) => <button key={d} onClick={() => setDesign(d)} className={`rounded-full px-4 py-1.5 font-semibold capitalize ${design === d ? "bg-white text-brand-ink" : ""}`}>{d}</button>)}</div>
          <div className="ml-auto flex gap-2">
            <button className="btn bg-white text-brand-ink" onClick={() => frame.current?.contentWindow?.print()}><Printer size={16} />Print</button>
            <a className="btn bg-brand-orange text-brand-ink" href={src(preview.id, "&download=true")}><Download size={16} />Download PDF</a>
            <button className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15" onClick={() => setPreview(null)} aria-label="Close preview"><X size={18} /></button>
          </div>
        </div>
        <iframe ref={frame} key={`${preview.id}-${design}`} src={src(preview.id)} title="Certificate PDF preview" className="mx-auto w-full max-w-5xl flex-1 rounded-2xl bg-white" />
      </div>)}
  </>);
}
