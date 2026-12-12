"use client";
import { useState } from "react";
import { post } from "@/lib/api";
import { Badge, Panel, PageTitle, Table, dt, useLoad } from "@/components/dash/ui";

export default function Submissions() {
  const courses = useLoad("/manage/courses"); const [cid, setCid] = useState(""); const [aid, setAid] = useState("");
  const course = useLoad(cid ? `/manage/courses/${cid}` : null); const subs = useLoad(aid ? `/manage/assignments/${aid}/submissions` : null);
  return (<><PageTitle title="Assignment submissions" />
    <div className="mb-5 grid gap-3 sm:grid-cols-2"><select className="input" value={cid} onChange={(e) => { setCid(e.target.value); setAid(""); }}><option value="">Select course</option>{courses.data?.items.map((c: any) => <option key={c.id} value={c.id}>{c.title}</option>)}</select>
      <select className="input" value={aid} onChange={(e) => setAid(e.target.value)} disabled={!course.data}><option value="">Select assignment</option>{course.data?.item.assignments.map((a: any) => <option key={a.id} value={a.id}>{a.title}</option>)}</select></div>
    {aid && <Table rows={subs.data?.items} empty="No submissions yet" cols={[{ h: "Student", c: (s) => s.user.fullName }, { h: "Submitted", c: (s) => dt(s.submittedAt) }, { h: "Answer", c: (s) => <p className="max-w-sm whitespace-pre-wrap">{s.text ?? "(file)"}</p> },
      { h: "Status", c: (s) => <Badge v={s.status} /> }, { h: "Grade", c: (s) => s.points ?? "—" },
      { h: "", c: (s) => <button className="text-sm font-semibold text-brand-purple" onClick={async () => { const p = prompt("Points?"); if (p === null) return; const fb = prompt("Feedback (optional)") ?? undefined; try { await post(`/manage/submissions/${s.id}/grade`, { points: Number(p), feedback: fb }); subs.reload(); } catch (e: any) { alert(e.message); } }}>Grade</button> }]} />}
    {!aid && <Panel>Choose a course and assignment to review submissions.</Panel>}</>);
}
