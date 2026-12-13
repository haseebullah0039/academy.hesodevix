"use client";
import { useState } from "react";
import { post } from "@/lib/api";
import { Badge, Panel, PageTitle, Table, dt, useLoad } from "@/components/dash/ui";

const STATUSES = ["NEW", "CONTACTED", "APPROVED", "REJECTED"];
export default function Applications() {
  const [status, setStatus] = useState("");
  const { data, reload } = useLoad(`/admin/applications${status ? `?status=${status}` : ""}`);
  const set = async (id: string, s: string) => { try { await post(`/admin/applications/${id}/status`, { status: s }); reload(); } catch (e: any) { alert(e.message); } };
  return (<><PageTitle title="Admission applications" sub="Public applications from the website — no account needed. Contact the applicant, then mark the status." />
    <Panel className="mb-4"><select className="input max-w-xs" aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></Panel>
    <Table rows={data?.items} empty="No applications yet" cols={[
      { h: "Applicant", c: (a) => <div><p className="font-semibold">{a.fullName}</p><p className="text-xs text-brand-violet/60">{a.phone} · {a.email}</p>{a.city && <p className="text-xs text-brand-violet/50">{a.city}</p>}</div> },
      { h: "Course", c: (a) => a.course?.title ?? "General enquiry" }, { h: "Mode", c: (a) => a.mode ?? "—" }, { h: "Batch", c: (a) => a.batch?.name ?? "No preference" },
      { h: "Applied", c: (a) => dt(a.createdAt) }, { h: "Status", c: (a) => <Badge v={a.status} /> },
      { h: "", c: (a) => <select className="input !py-1.5 text-sm" aria-label="Set status" value={a.status} onChange={(e) => set(a.id, e.target.value)}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select> }]} /></>);
}
