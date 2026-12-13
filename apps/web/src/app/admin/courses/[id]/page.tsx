"use client";
import { use, useState } from "react";
import { Trash2, Upload } from "lucide-react";
import Link from "next/link";
import { del, patch, post, upload } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { AutoForm } from "@/components/admin/AutoForm";
import { Alert } from "@/components/ui/Form";
import { Panel, PageTitle, useLoad } from "@/components/dash/ui";
import { Spinner } from "@/components/ui/Spinner";

export default function CourseEditor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params); const { user } = useAuth(); const staff = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
  const { data, error, reload } = useLoad(`/manage/courses/${id}`);
  const ins = useLoad(staff ? "/public/instructors" : null);
  const [msg, setMsg] = useState("");
  if (error) return <Alert>{error}</Alert>;
  if (!data) return <Spinner />;
  const c = data.item;
  const run = async (fn: () => Promise<unknown>) => { setMsg(""); try { await fn(); reload(); } catch (e: any) { setMsg(e.message); } };
  const up = (path: string, name = "file") => (e: React.ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; if (!f) return; const fm = new FormData(); fm.set(name, f); fm.set("title", f.name); run(() => upload(path, fm)); e.target.value = ""; };
  return (<>
    <PageTitle title={c.title} sub={`Status: ${c.status}`} action={<Link className="btn-ghost" href={`/admin/courses/${id}/preview`}>Preview public page</Link>} />{msg && <div className="mb-4"><Alert>{msg}</Alert></div>}
    <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
      <div className="space-y-6">
        <Panel><h2 className="mb-4 font-semibold">Curriculum</h2>
          <div className="space-y-4">{c.modules.map((m: any) => (<div key={m.id} className="rounded-xl border border-brand-violet/10">
            <div className="flex items-center justify-between bg-brand-violet/[0.04] px-4 py-3"><p className="font-semibold">{m.title}</p>
              <button aria-label="Delete module" className="text-red-600" onClick={() => confirm("Delete module and its lessons?") && run(() => del(`/manage/modules/${m.id}`))}><Trash2 size={16} /></button></div>
            <ul className="divide-y divide-brand-violet/5">{m.lessons.map((l: any) => (<li key={l.id} className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm"><span className="flex-1">{l.title} <span className="text-xs text-brand-violet/45">({l.type.toLowerCase()}{l.videoKey ? ", video uploaded" : ""})</span></span>
              <label className="inline-flex cursor-pointer items-center gap-1 font-semibold text-brand-purple"><Upload size={14} />Video<input type="file" accept="video/mp4,video/webm" className="hidden" onChange={up(`/manage/lessons/${l.id}/video`)} /></label>
              <label className="inline-flex items-center gap-1 text-xs"><input type="checkbox" defaultChecked={l.isPreview} onChange={(e) => run(() => patch(`/manage/lessons/${l.id}`, { isPreview: e.target.checked }))} />Free preview</label>
              <button aria-label="Delete lesson" className="text-red-600" onClick={() => run(() => del(`/manage/lessons/${l.id}`))}><Trash2 size={14} /></button></li>))}</ul>
            <details className="border-t border-brand-violet/10 px-4 py-3"><summary className="cursor-pointer text-sm font-semibold text-brand-purple">Edit module details</summary><div className="mt-3"><AutoForm reset={false} cta="Save module" onDone={reload} submit={(v) => patch(`/manage/modules/${m.id}`, v)} fields={[{ name: "title", label: "Title", def: m.title }, { name: "durationText", label: "Estimated duration", def: m.durationText }, { name: "description", label: "Description", type: "textarea", def: m.description }, { name: "outcomes", label: "Learning outcomes (one per line)", type: "lines", def: m.outcomes ?? [] }, { name: "sortOrder", label: "Order", type: "number", def: m.sortOrder }]} /></div></details>
            <details className="border-t border-brand-violet/10 px-4 py-3"><summary className="cursor-pointer text-sm font-semibold text-brand-purple">Add lesson (topic)</summary><div className="mt-3"><AutoForm cta="Add lesson" onDone={reload} submit={(v) => post(`/manage/modules/${m.id}/lessons`, v)} fields={[
              { name: "title", label: "Lesson title", required: true }, { name: "type", label: "Type", type: "select", required: true, def: "VIDEO", options: [["VIDEO", "Video"], ["TEXT", "Text"], ["MATERIAL", "Material"]] },
              { name: "content", label: "Notes / text content", type: "textarea" }, { name: "sortOrder", label: "Order", type: "number", def: m.lessons.length }]} /></div></details></div>))}</div>
          <div className="mt-5"><AutoForm cta="Add module" onDone={reload} submit={(v) => post(`/manage/courses/${id}/modules`, v)} fields={[{ name: "title", label: "New module title", required: true }, { name: "durationText", label: "Estimated duration (e.g. 2 weeks)" }, { name: "description", label: "Module description", type: "textarea" }, { name: "outcomes", label: "Module learning outcomes (one per line)", type: "lines" }, { name: "sortOrder", label: "Order", type: "number", def: c.modules.length }]} /></div></Panel>

        <Panel><h2 className="mb-3 font-semibold">Study materials</h2><ul className="divide-y divide-brand-violet/10 text-sm">{c.materials.map((m: any) => (<li key={m.id} className="flex items-center justify-between py-2.5"><span>{m.title}</span><button className="text-red-600" onClick={() => run(() => del(`/manage/materials/${m.id}`))}><Trash2 size={14} /></button></li>))}</ul>
          <label className="btn-ghost mt-3 cursor-pointer"><Upload size={16} />Upload material (PDF, Office, image, ZIP)<input type="file" className="hidden" onChange={up(`/manage/courses/${id}/materials`)} /></label></Panel>

        <Panel><h2 className="mb-3 font-semibold">Assignments</h2><ul className="mb-4 space-y-1 text-sm">{c.assignments.map((a: any) => <li key={a.id}>• {a.title} ({a.maxPoints} pts)</li>)}</ul>
          <AutoForm cta="Add assignment" onDone={reload} submit={(v) => post(`/manage/courses/${id}/assignments`, v)} fields={[{ name: "title", label: "Title", required: true }, { name: "maxPoints", label: "Max points", type: "number", def: 100 }, { name: "dueAt", label: "Due", type: "datetime" }, { name: "instructions", label: "Instructions", type: "textarea", required: true }]} /></Panel>

        <Panel><h2 className="mb-3 font-semibold">Quizzes</h2><ul className="mb-4 space-y-1 text-sm">{c.quizzes.map((q: any) => (<li key={q.id} className="flex justify-between">• {q.title} ({q._count.questions} questions)<button className="text-red-600" onClick={() => run(() => del(`/manage/quizzes/${q.id}`))}><Trash2 size={14} /></button></li>))}</ul>
          <QuizBuilder onCreate={(v) => run(() => post(`/manage/courses/${id}/quizzes`, v))} /></Panel>
      </div>
      <div className="space-y-6">
        <Panel><h2 className="mb-4 font-semibold">Course details</h2><AutoForm reset={false} cta="Save details" onDone={reload} submit={(v) => patch(`/manage/courses/${id}`, { ...v, ...(v.faqs ? { faqs: v.faqs.map((l: string) => { const [q, ...a] = l.split("|"); return { question: q.trim(), answer: a.join("|").trim() }; }).filter((f: any) => f.question && f.answer) } : {}) })} fields={[
          { name: "title", label: "Title", def: c.title }, { name: "subtitle", label: "Subtitle", def: c.subtitle }, { name: "description", label: "Description", type: "textarea", def: c.description },
          { name: "outcomes", label: "Outcomes (one per line)", type: "lines", def: c.outcomes }, { name: "requirements", label: "Requirements", type: "lines", def: c.requirements },
          { name: "thumbnailUrl", label: "Thumbnail URL", def: c.thumbnailUrl }, { name: "durationWeeks", label: "Weeks", type: "number", def: c.durationWeeks },
          { name: "completionPercent", label: "Certificate: min. completion %", type: "number", def: c.completionPercent }, { name: "requireQuizzesPassed", label: "Require all quizzes passed", type: "checkbox", def: c.requireQuizzesPassed },
          { name: "totalDays", label: "Total training days", type: "number", def: c.totalDays }, { name: "classesPerWeek", label: "Classes per week", type: "number", def: c.classesPerWeek }, { name: "classMinutes", label: "Daily class duration (minutes)", type: "number", def: c.classMinutes },
          { name: "audience", label: "Who should take this course", type: "textarea", def: c.audience }, { name: "highlights", label: "Hero highlights (one per line, max 8)", type: "lines", def: c.highlights ?? [] }, { name: "tools", label: "Required software / tools (one per line)", type: "lines", def: c.tools ?? [] },
          { name: "faqs", label: "FAQs (one per line: Question | Answer)", type: "lines", def: (c.faqs ?? []).map((f: any) => `${f.question} | ${f.answer}`) },
          ...(staff ? [{ name: "onlinePriceCents", label: "Online fee (PKR)", type: "cents" as const, def: c.onlinePriceCents == null ? undefined : c.onlinePriceCents / 100 }, { name: "physicalPriceCents", label: "Physical fee (PKR)", type: "cents" as const, def: c.physicalPriceCents == null ? undefined : c.physicalPriceCents / 100 },
            { name: "priceCents", label: "Legacy single price (PKR) — payments fallback only", type: "cents" as const, def: c.priceCents / 100 }, { name: "isFree", label: "Free course", type: "checkbox" as const, def: c.isFree }, { name: "admissionsOpen", label: "Admissions open", type: "checkbox" as const, def: c.admissionsOpen }, { name: "isProgram", label: "Combined career program (shown under Available Programs)", type: "checkbox" as const, def: c.isProgram }] : []),
          { name: "seoTitle", label: "SEO title (≤70)", def: c.seoTitle }, { name: "seoDescription", label: "SEO description (≤170)", type: "textarea", def: c.seoDescription }]} /></Panel>
        {staff && <Panel><h2 className="mb-3 font-semibold">Instructor</h2><select className="input" defaultValue={c.instructorId ?? ""} onChange={(e) => run(() => patch(`/manage/courses/${id}`, { instructorId: e.target.value || null }))}>
          <option value="">Unassigned</option>{ins.data?.items.map((i: any) => <option key={i.slug} value={i.id ?? ""} disabled={!i.id}>{i.user.fullName}</option>)}</select>
          <p className="mt-2 text-xs text-brand-violet/50">Instructor profiles are managed from Students &amp; Users (Super Admin).</p></Panel>}
      </div></div></>);
}

function QuizBuilder({ onCreate }: { onCreate: (v: any) => void }) {
  const [qs, setQs] = useState([{ prompt: "", options: "", correct: "1" }]); const [title, setTitle] = useState(""); const [pass, setPass] = useState(60);
  return (<div className="space-y-3 rounded-xl border border-brand-violet/10 p-4">
    <input className="input" placeholder="Quiz title" value={title} onChange={(e) => setTitle(e.target.value)} />
    <input className="input" type="number" min={1} max={100} value={pass} onChange={(e) => setPass(+e.target.value)} aria-label="Pass percent" />
    {qs.map((q, i) => (<div key={i} className="space-y-2 rounded-lg bg-brand-violet/[0.03] p-3"><input className="input" placeholder={`Question ${i + 1}`} value={q.prompt} onChange={(e) => setQs(qs.map((x, j) => (j === i ? { ...x, prompt: e.target.value } : x)))} />
      <textarea className="input" rows={3} placeholder="Options, one per line" value={q.options} onChange={(e) => setQs(qs.map((x, j) => (j === i ? { ...x, options: e.target.value } : x)))} />
      <input className="input" placeholder="Correct option number(s), e.g. 2 or 1,3" value={q.correct} onChange={(e) => setQs(qs.map((x, j) => (j === i ? { ...x, correct: e.target.value } : x)))} /></div>))}
    <div className="flex gap-3"><button type="button" className="btn-ghost" onClick={() => setQs([...qs, { prompt: "", options: "", correct: "1" }])}>Add question</button>
      <button type="button" className="btn-purple" onClick={() => onCreate({ title, passPercent: pass, questions: qs.map((q) => { const options = q.options.split("\n").map((s) => s.trim()).filter(Boolean); const correct = q.correct.split(",").map((n) => parseInt(n, 10) - 1).filter((n) => n >= 0);
        return { type: correct.length > 1 ? "MULTIPLE" : "SINGLE", prompt: q.prompt, options, correct }; }) })}>Create quiz</button></div></div>);
}
