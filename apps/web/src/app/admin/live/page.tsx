"use client";
import Link from "next/link";
import { useState } from "react";
import { post, put } from "@/lib/api";
import { AutoForm } from "@/components/admin/AutoForm";
import { Alert } from "@/components/ui/Form";
import { Badge, Panel, PageTitle, Table, dt, useLoad } from "@/components/dash/ui";

export default function AdminLive() {
  const { data, reload } = useLoad("/live"); const courses = useLoad("/manage/courses"); const batches = useLoad("/admin/batches");
  const [msg, setMsg] = useState(""); const [reg, setReg] = useState<string>("");
  const act = async (fn: () => Promise<unknown>) => { setMsg(""); try { await fn(); reload(); } catch (e: any) { setMsg(e.message); } };
  return (<><PageTitle title="Live classes & attendance" sub="Schedule online sessions (LiveKit) and physical classes." />
    {msg && <div className="mb-4"><Alert>{msg}</Alert></div>}
    <Panel className="mb-6"><h2 className="mb-4 font-semibold">Schedule a class</h2>{courses.data && <AutoForm cta="Schedule" onDone={reload} submit={(v) => post("/live", v)} fields={[
      { name: "courseId", label: "Course", type: "select", required: true, options: courses.data.items.map((c: any) => [c.id, c.title]) }, { name: "title", label: "Title", required: true },
      { name: "scheduledAt", label: "Date & time", type: "datetime", required: true }, { name: "durationMin", label: "Duration (min)", type: "number", def: 60 },
      { name: "batchId", label: "Batch (optional)", type: "select", options: (batches.data?.items ?? []).map((b: any) => [b.id, `${b.course.title} — ${b.name}`]) },
      { name: "isPhysical", label: "Physical class (no online room)", type: "checkbox" }, { name: "waitingRoom", label: "Use waiting room", type: "checkbox", def: true }]} />}</Panel>
    <Table rows={data?.items} empty="No sessions scheduled" cols={[{ h: "Class", c: (s) => <span className="font-semibold">{s.title}</span> }, { h: "Course", c: (s) => s.course.title }, { h: "When", c: (s) => dt(s.scheduledAt) }, { h: "Type", c: (s) => (s.isPhysical ? "Physical" : "Online") }, { h: "Status", c: (s) => <Badge v={s.status} /> },
      { h: "Actions", c: (s) => (<div className="flex flex-wrap gap-3 text-sm font-semibold">
        {!s.isPhysical && s.status === "SCHEDULED" && <button className="text-emerald-700" onClick={() => act(() => post(`/live/${s.id}/start`))}>Start</button>}
        {!s.isPhysical && s.status === "LIVE" && <><Link className="text-brand-purple" href={`/admin/live/${s.id}`}>Enter room</Link><button className="text-red-600" onClick={() => act(() => post(`/live/${s.id}/end`))}>End</button></>}
        {s.status === "SCHEDULED" && <button className="text-amber-700" onClick={() => act(() => post(`/live/${s.id}/cancel`))}>Cancel</button>}
        <button className="text-brand-purple" onClick={() => setReg(reg === s.id ? "" : s.id)}>Attendance</button></div>) }]} />
    {reg && <Register id={reg} />}</>);
}

function Register({ id }: { id: string }) {
  const { data, reload } = useLoad(`/live/${id}/attendance`); const [marks, setMarks] = useState<Record<string, string>>({}); const [ok, setOk] = useState("");
  if (!data) return null;
  return (<Panel className="mt-6"><h2 className="mb-3 font-semibold">Attendance register</h2>
    <table className="w-full text-sm"><tbody className="divide-y divide-brand-violet/10">{data.items.map((u: any) => (<tr key={u.id}><td className="py-2.5">{u.fullName} <span className="text-xs text-brand-violet/45">{u.student?.studentCode}</span></td>
      <td className="py-2.5"><select className="input !py-1.5" value={marks[u.id] ?? u.status ?? ""} onChange={(e) => setMarks({ ...marks, [u.id]: e.target.value })}><option value="">Unmarked</option>{["PRESENT", "ABSENT", "LATE", "EXCUSED"].map((s) => <option key={s}>{s}</option>)}</select></td></tr>))}</tbody></table>
    {ok && <p className="mt-3 text-sm text-emerald-700">{ok}</p>}
    <button className="btn-purple mt-4" onClick={async () => { const list = Object.entries(marks).filter(([, s]) => s).map(([userId, status]) => ({ userId, status })); if (!list.length) return; await put(`/live/${id}/attendance`, { marks: list }); setOk("Attendance saved"); reload(); }}>Save attendance</button></Panel>);
}
