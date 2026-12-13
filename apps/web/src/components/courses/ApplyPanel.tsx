"use client";
import { useState } from "react";
import { Building2, CheckCircle2, MessageCircle, Video } from "lucide-react";
import { post } from "@/lib/api";
import { whatsappUrl } from "@/lib/brand";
import { Alert, Field, useSubmit } from "@/components/ui/Form";
import { batchSchedule, modeFee, offersOnline, offersPhysical } from "@/lib/course-ui";

/** Public admission application — no login. Mode → batch → details. The server re-validates course, mode and batch. */
export function ApplyPanel({ course }: { course: any }) {
  const modes = [...(offersOnline(course) ? ["ONLINE"] : []), ...(offersPhysical(course) ? ["PHYSICAL"] : [])] as ("ONLINE" | "PHYSICAL")[];
  const [mode, setMode] = useState<"ONLINE" | "PHYSICAL">(modes[0] ?? "ONLINE");
  const [batchId, setBatchId] = useState("");
  const [done, setDone] = useState(false);
  const batches = (course.batches as any[]).filter((b) => b.mode === mode || b.mode === "HYBRID");
  const fee = modeFee(course, mode);
  const s = useSubmit(async (f: FormData) => {
    const v = (k: string) => String(f.get(k) ?? "").trim();
    await post("/public/applications", { courseId: course.id, mode, batchId: batchId || undefined, fullName: v("fullName"), email: v("email"), phone: v("phone"),
      city: v("city") || undefined, education: v("education") || undefined, note: v("note") || undefined });
    setDone(true);
  });
  if (!course.admissionsOpen) return (<div className="rounded-3xl border border-brand-violet/10 bg-white p-8 text-center"><h3 className="display text-2xl">Admissions are currently closed</h3>
    <p className="mt-2 text-brand-violet/70">Message us on WhatsApp and we will tell you when the next batch opens.</p>
    <a href={whatsappUrl(`Assalam o Alaikum! When will admissions open for ${course.title}?`)} target="_blank" rel="noopener noreferrer" className="btn-primary mt-5 inline-flex"><MessageCircle size={16} />WhatsApp us</a></div>);
  if (done) return (<div className="rounded-3xl border border-brand-violet/10 bg-white p-10 text-center"><CheckCircle2 className="mx-auto text-emerald-600" size={44} />
    <h3 className="display mt-4 text-3xl">Application received</h3>
    <p className="mx-auto mt-3 max-w-md text-brand-violet/70">Thank you for applying for {course.title}. The academy will contact you with the next steps. After admission you will receive your batch access details for the student portal.</p></div>);
  return (
    <form onSubmit={(e) => { e.preventDefault(); s.run(new FormData(e.currentTarget)); }} className="space-y-6 rounded-3xl border border-brand-violet/10 bg-white p-5 shadow-card sm:p-8">
      {s.error && <Alert>{s.error}</Alert>}
      <div><p className="label">1. Learning mode</p>
        <div className="grid gap-3 sm:grid-cols-2">{modes.map((m) => (
          <button type="button" key={m} onClick={() => { setMode(m); setBatchId(""); }} aria-pressed={mode === m}
            className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${mode === m ? "border-brand-purple bg-brand-purple/5 ring-2 ring-brand-purple/20" : "border-brand-violet/15 hover:border-brand-purple/40"}`}>
            {m === "ONLINE" ? <Video className="text-brand-purple" /> : <Building2 className="text-brand-purple" />}
            <span><span className="block font-semibold">{m === "ONLINE" ? "Online classes" : "Physical classes (Chakdara)"}</span>
              <span className="text-sm text-brand-violet/60">Fee: {modeFee(course, m) ?? "shared on request"}</span></span></button>))}</div></div>
      <div><p className="label">2. Choose a batch</p>
        {batches.length === 0 ? <p className="rounded-xl bg-brand-violet/[.04] p-4 text-sm text-brand-violet/70">No {mode === "ONLINE" ? "online" : "physical"} batch is scheduled right now. Submit your application and we will contact you when the next one opens.</p>
          : <div className="space-y-2">
            <label className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm ${batchId === "" ? "border-brand-purple bg-brand-purple/5" : "border-brand-violet/15"}`}><input type="radio" name="batch" checked={batchId === ""} onChange={() => setBatchId("")} />No preference — notify me about the next batch</label>
            {batches.map((b) => (<label key={b.id} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm ${b.seatsLeft === 0 ? "opacity-50" : ""} ${batchId === b.id ? "border-brand-purple bg-brand-purple/5" : "border-brand-violet/15"}`}>
              <input type="radio" name="batch" disabled={b.seatsLeft === 0} checked={batchId === b.id} onChange={() => setBatchId(b.id)} className="mt-1" />
              <span><span className="font-semibold">{b.name}</span> · starts {new Date(b.startDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                {batchSchedule(b) && <span className="block text-brand-violet/60">{batchSchedule(b)}</span>}
                <span className="block text-xs text-brand-violet/50">{b.seatsLeft === 0 ? "Batch full" : `${b.seatsLeft} seat${b.seatsLeft === 1 ? "" : "s"} left`}</span></span></label>))}</div>}</div>
      <div><p className="label">3. Your details</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name *" error={s.fields.fullName?.[0]}><input name="fullName" required minLength={2} autoComplete="name" className="input" /></Field>
          <Field label="Phone / WhatsApp *" error={s.fields.phone?.[0]}><input name="phone" type="tel" required minLength={7} autoComplete="tel" className="input" /></Field>
          <Field label="Email *" error={s.fields.email?.[0]}><input name="email" type="email" required autoComplete="email" className="input" /></Field>
          <Field label="City"><input name="city" className="input" /></Field></div>
        <div className="mt-4"><Field label="Current education"><input name="education" placeholder="e.g. Intermediate, BS Computer Science" className="input" /></Field></div>
        <div className="mt-4"><Field label="Anything we should know? (optional)"><textarea name="note" rows={2} className="input" /></Field></div></div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-brand-ink p-4 text-white"><p className="text-sm text-white/70">{mode === "ONLINE" ? "Online" : "Physical"} fee</p><p className="text-lg font-bold">{fee ?? "Shared on request"}</p></div>
      <button className="btn-primary w-full !py-3.5" disabled={s.pending}>{s.pending ? "Submitting…" : "Apply for this course"}</button>
      <p className="text-center text-xs text-brand-violet/55">No account needed. The academy confirms your batch and fee after reviewing your application.</p>
    </form>
  );
}
