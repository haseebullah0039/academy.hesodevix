"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { get, post } from "@/lib/api";
import { Alert, Field, useSubmit } from "./ui/Form";

/** Public admission application — no account or login required. Goes to the academy's contact inbox. */
export function AdmissionForm() {
  const sp = useSearchParams();
  const [courses, setCourses] = useState<{ slug: string; title: string }[]>([]);
  const [done, setDone] = useState(false);
  useEffect(() => { get("/public/courses?pageSize=50").then((r) => setCourses(r.items)).catch(() => {}); }, []);
  const s = useSubmit(async (f: FormData) => {
    const v = (k: string) => String(f.get(k) ?? "").trim();
    const message = ["ADMISSION APPLICATION", `Course: ${v("course") || "Not decided yet"}`, `Preferred mode: ${v("mode")}`, `City: ${v("city") || "—"}`,
      `Education: ${v("education") || "—"}`, v("note") && `Note: ${v("note")}`].filter(Boolean).join("\n");
    await post("/public/contact", { name: v("name"), email: v("email"), phone: v("phone"), message });
    setDone(true);
  });
  if (done) return (
    <div className="rounded-3xl border border-brand-violet/10 bg-white p-10 text-center shadow-card"><CheckCircle2 className="mx-auto text-emerald-600" size={44} />
      <h2 className="display mt-4 text-3xl">Application received</h2>
      <p className="mx-auto mt-3 max-w-md text-brand-violet/70">Thank you. The academy team will contact you by phone or email with batch details and the next steps. After admission you will receive your access details for the student portal.</p>
      <Link href="/courses" className="btn-ghost mt-6">Keep exploring courses</Link></div>);
  return (
    <form onSubmit={(e) => { e.preventDefault(); s.run(new FormData(e.currentTarget)); }} className="space-y-5 rounded-3xl border border-brand-violet/10 bg-white p-6 shadow-card sm:p-9">
      {s.error && <Alert>{s.error}</Alert>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name *" error={s.fields.name?.[0]}><input name="name" required minLength={2} autoComplete="name" className="input" /></Field>
        <Field label="Phone / WhatsApp *"><input name="phone" type="tel" required autoComplete="tel" className="input" /></Field>
        <Field label="Email *" error={s.fields.email?.[0]}><input name="email" type="email" required autoComplete="email" className="input" /></Field>
        <Field label="City"><input name="city" className="input" /></Field>
        <Field label="Course of interest"><select name="course" defaultValue={sp.get("course") ? courses.find((c) => c.slug === sp.get("course"))?.title ?? "" : ""} key={courses.length} className="input"><option value="">Not decided yet</option>{courses.map((c) => <option key={c.slug} value={c.title}>{c.title}</option>)}</select></Field>
        <Field label="Preferred learning mode"><select name="mode" className="input"><option>Online</option><option>Physical classes</option><option>Either</option></select></Field>
      </div>
      <Field label="Current education"><input name="education" placeholder="e.g. Intermediate, BS Computer Science" className="input" /></Field>
      <Field label="Anything we should know? (optional)"><textarea name="note" rows={3} className="input" /></Field>
      <button className="btn-primary w-full !py-3.5" disabled={s.pending}>{s.pending ? "Submitting…" : "Submit application"}</button>
      <p className="text-center text-xs text-brand-violet/55">No account needed. Already admitted? <Link className="font-semibold text-brand-purple" href="/login">Student login</Link></p>
    </form>
  );
}
