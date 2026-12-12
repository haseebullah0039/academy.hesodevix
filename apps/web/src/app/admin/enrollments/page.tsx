"use client";
import { useState } from "react";
import { post } from "@/lib/api";
import { Badge, PageTitle, Table, dt, useLoad } from "@/components/dash/ui";

export default function Enrollments() {
  const [status, setStatus] = useState("APPLIED"); const { data, reload } = useLoad(`/admin/enrollments${status ? `?status=${status}` : ""}`);
  const act = async (fn: () => Promise<unknown>) => { try { await fn(); reload(); } catch (e: any) { alert(e.message); } };
  return (<><PageTitle title="Enrollments" action={<select className="input" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All</option>{["APPLIED", "APPROVED", "ACTIVE", "COMPLETED", "REJECTED", "CANCELLED"].map((s) => <option key={s}>{s}</option>)}</select>} />
    <Table rows={data?.items} empty="No enrollments in this state" cols={[{ h: "Student", c: (e) => <div><p className="font-semibold">{e.user.fullName}</p><p className="text-xs text-brand-violet/50">{e.user.student?.studentCode}</p></div> }, { h: "Course", c: (e) => e.course.title },
      { h: "Mode", c: (e) => e.mode.toLowerCase() }, { h: "Applied", c: (e) => dt(e.createdAt) }, { h: "Status", c: (e) => <Badge v={e.status} /> },
      { h: "", c: (e) => (<div className="flex gap-3 text-sm font-semibold">
        {["APPLIED", "APPROVED"].includes(e.status) && <button className="text-emerald-700" onClick={() => act(() => post(`/admin/enrollments/${e.id}/status`, { status: "ACTIVE" }))}>Activate</button>}
        {e.status === "APPLIED" && <button className="text-sky-700" onClick={() => act(() => post(`/admin/enrollments/${e.id}/status`, { status: "APPROVED" }))}>Approve</button>}
        {["APPLIED", "APPROVED"].includes(e.status) && <button className="text-red-600" onClick={() => act(() => post(`/admin/enrollments/${e.id}/status`, { status: "REJECTED" }))}>Reject</button>}
        {["ACTIVE", "COMPLETED"].includes(e.status) && <a className="text-brand-purple" href="/admin/certificates">Issue certificate</a>}</div>) }]} /></>);
}
