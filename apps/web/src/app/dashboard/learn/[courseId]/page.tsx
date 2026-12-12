"use client";
import { use, useEffect, useMemo, useState } from "react";
import { Award, Check, Download, FileText, PlayCircle } from "lucide-react";
import { get, post, upload } from "@/lib/api";
import { Alert, useSubmit } from "@/components/ui/Form";
import { Panel, PageTitle, useLoad } from "@/components/dash/ui";
import { Spinner } from "@/components/ui/Spinner";

export default function Learn({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = use(params);
  const { data, error, reload } = useLoad(`/me/courses/${courseId}/content`);
  const [lessonId, setLessonId] = useState<string>("");
  const [tab, setTab] = useState<"lesson" | "assignments" | "quizzes">("lesson");
  const lessons = useMemo(() => data?.course.modules.flatMap((m: any) => m.lessons) ?? [], [data]);
  useEffect(() => { if (!lessonId && lessons[0]) setLessonId(lessons[0].id); }, [lessons, lessonId]);
  const lesson = lessons.find((l: any) => l.id === lessonId);
  const done = (id: string) => data?.progress.some((p: any) => p.lessonId === id && p.completedAt);
  const cert = useSubmit(async () => { await post(`/me/courses/${courseId}/certificate`); window.location.href = "/dashboard/certificates"; });

  if (error) return <Alert>{error}</Alert>;
  if (!data) return <Spinner />;
  const c = data.completion;
  return (
    <>
      <PageTitle title={data.course.title} sub={`${c.percent}% complete · ${c.done}/${c.total} lessons`} action={c.eligible ? <button className="btn-primary" onClick={() => cert.run(undefined as never)} disabled={cert.pending}><Award size={16} />Get certificate</button> : undefined} />
      {cert.error && <Alert>{cert.error}</Alert>}
      <div className="mb-6 flex gap-2">{(["lesson", "assignments", "quizzes"] as const).map((t) => (<button key={t} onClick={() => setTab(t)} className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${tab === t ? "bg-brand-purple text-white" : "bg-white text-brand-violet/70"}`}>{t === "lesson" ? "Lectures" : t}</button>))}</div>
      {tab === "lesson" && (
        <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
          <div className="space-y-6">
            {lesson ? <LessonView key={lesson.id} lesson={lesson} done={!!done(lesson.id)} onChange={reload} /> : <Panel>This course has no lessons yet.</Panel>}
            {data.course.materials.length > 0 && <Panel><h2 className="font-semibold">Study materials</h2><ul className="mt-3 divide-y divide-brand-violet/10">{data.course.materials.map((m: any) => (<li key={m.id} className="flex items-center justify-between py-3 text-sm"><span className="flex items-center gap-2"><FileText size={16} className="text-brand-purple" />{m.title}</span>
              <a className="inline-flex items-center gap-1 font-semibold text-brand-purple" href={`/api/me/materials/${m.id}/download`}><Download size={14} />Download</a></li>))}</ul></Panel>}
          </div>
          <Panel className="h-fit !p-0"><div className="max-h-[70vh] overflow-y-auto">{data.course.modules.map((m: any) => (<div key={m.id}><p className="sticky top-0 bg-brand-violet/5 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-brand-violet/60">{m.title}</p>
            {m.lessons.map((l: any) => (<button key={l.id} onClick={() => setLessonId(l.id)} className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition hover:bg-brand-violet/5 ${l.id === lessonId ? "bg-brand-purple/10 font-semibold" : ""}`}>
              {done(l.id) ? <Check size={16} className="text-emerald-600" /> : <PlayCircle size={16} className="text-brand-purple" />}<span className="flex-1">{l.title}</span></button>))}</div>))}</div></Panel>
        </div>)}
      {tab === "assignments" && <Assignments courseId={courseId} />}
      {tab === "quizzes" && <Quizzes courseId={courseId} />}
    </>);
}

function LessonView({ lesson, done, onChange }: { lesson: any; done: boolean; onChange: () => void }) {
  const mark = useSubmit(async () => { await post(`/me/lessons/${lesson.id}/progress`, { completed: !done }); onChange(); });
  return (<Panel className="!p-0 overflow-hidden">
    {lesson.hasVideo && <video controls controlsList="nodownload" playsInline preload="metadata" className="aspect-video w-full bg-black" src={`/api/me/lessons/${lesson.id}/video`} onEnded={() => !done && mark.run(undefined as never)} />}
    <div className="p-6"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">{lesson.title}</h2>
      <button className={done ? "btn-ghost" : "btn-purple"} onClick={() => mark.run(undefined as never)} disabled={mark.pending}>{done ? "Mark as not done" : "Mark as complete"}</button></div>
      {lesson.content && <div className="mt-4 whitespace-pre-line leading-relaxed text-brand-violet/80">{lesson.content}</div>}
      {!lesson.hasVideo && !lesson.content && <p className="mt-4 text-brand-violet/60">Content for this lesson is coming soon.</p>}</div></Panel>);
}

function Assignments({ courseId }: { courseId: string }) {
  const { data, reload } = useLoad(`/me/courses/${courseId}/assignments`);
  if (!data) return <Spinner />;
  if (!data.items.length) return <Panel>No assignments yet.</Panel>;
  return (<div className="space-y-5">{data.items.map((a: any) => <AssignmentCard key={a.id} a={a} onDone={reload} />)}</div>);
}
function AssignmentCard({ a, onDone }: { a: any; onDone: () => void }) {
  const sub = a.submissions[0];
  const s = useSubmit(async (f: FormData) => { await upload(`/me/assignments/${a.id}/submit`, f); onDone(); });
  return (<Panel><h3 className="font-semibold">{a.title}</h3><p className="mt-1 whitespace-pre-line text-sm text-brand-violet/70">{a.instructions}</p>
    <p className="mt-2 text-xs text-brand-violet/50">{a.maxPoints} points{a.dueAt && ` · due ${new Date(a.dueAt).toLocaleString()}`}</p>
    {sub?.status === "GRADED" && <Alert kind="ok">Graded: {sub.points}/{a.maxPoints}{sub.feedback && ` — ${sub.feedback}`}</Alert>}
    {sub && sub.status !== "GRADED" && <p className="mt-3 text-sm text-emerald-700">Submitted — awaiting grading. You may resubmit.</p>}
    {sub?.status !== "GRADED" && (<form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); s.run(new FormData(e.currentTarget)); }}>
      {s.error && <Alert>{s.error}</Alert>}<textarea name="text" rows={3} className="input" placeholder="Your answer or notes" /><input type="file" name="file" className="text-sm" /><button className="btn-purple" disabled={s.pending}>{s.pending ? "Submitting…" : "Submit"}</button></form>)}</Panel>);
}

function Quizzes({ courseId }: { courseId: string }) {
  const { data, reload } = useLoad(`/me/courses/${courseId}/quizzes`);
  if (!data) return <Spinner />;
  if (!data.items.length) return <Panel>No quizzes yet.</Panel>;
  return <div className="space-y-5">{data.items.map((q: any) => <QuizCard key={q.id} q={q} onDone={reload} />)}</div>;
}
function QuizCard({ q, onDone }: { q: any; onDone: () => void }) {
  const [ans, setAns] = useState<Record<string, number[]>>({}); const [res, setRes] = useState<any>(null);
  const s = useSubmit(async () => { setRes(await post(`/me/quizzes/${q.id}/attempt`, { answers: ans })); onDone(); });
  const toggle = (qid: string, i: number, multi: boolean) => setAns((a) => ({ ...a, [qid]: multi ? ((a[qid] ?? []).includes(i) ? a[qid].filter((x) => x !== i) : [...(a[qid] ?? []), i]) : [i] }));
  return (<Panel><div className="flex items-center justify-between"><h3 className="font-semibold">{q.title}</h3><span className="text-xs text-brand-violet/55">Pass mark {q.passPercent}%{q.attempts[0] && ` · last score ${q.attempts[0].scorePercent}%`}</span></div>
    <form className="mt-4 space-y-5" onSubmit={(e) => { e.preventDefault(); s.run(undefined as never); }}>
      {q.questions.map((qq: any, n: number) => (<fieldset key={qq.id}><legend className="font-medium">{n + 1}. {qq.prompt}</legend>
        <div className="mt-2 space-y-2">{(qq.options as string[]).map((o, i) => { const multi = qq.type === "MULTIPLE"; return (<label key={i} className="flex cursor-pointer items-center gap-3 rounded-lg border border-brand-violet/10 px-3 py-2 text-sm hover:bg-brand-violet/5">
          <input type={multi ? "checkbox" : "radio"} name={qq.id} checked={(ans[qq.id] ?? []).includes(i)} onChange={() => toggle(qq.id, i, multi)} />{o}</label>); })}</div></fieldset>))}
      {s.error && <Alert>{s.error}</Alert>}{res && <Alert kind={res.passed ? "ok" : "error"}>Score {res.scorePercent}% — {res.passed ? "passed" : `not passed (need ${res.passPercent}%)`}</Alert>}
      <button className="btn-purple" disabled={s.pending}>{s.pending ? "Submitting…" : "Submit quiz"}</button></form></Panel>);
}
void get;
