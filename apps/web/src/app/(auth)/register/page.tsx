"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { post } from "@/lib/api";
import { Alert, Field, fd, useSubmit } from "@/components/ui/Form";
import { AuthTabs } from "@/components/auth/AuthTabs";

/** 12345-1234567-1 while typing (digits only, dashes inserted). */
const fmtCnic = (v: string) => { const d = v.replace(/\D/g, "").slice(0, 13); return [d.slice(0, 5), d.slice(5, 12), d.slice(12)].filter(Boolean).join("-"); };

function RegisterForm() {
  const sp = useSearchParams(); const next = sp.get("next");
  const [done, setDone] = useState<null | { needsVerification: boolean }>(null);
  const [cnic, setCnic] = useState(""); const [clientErr, setClientErr] = useState<Record<string, string>>({});
  const s = useSubmit(async (v: Record<string, string>) => {
    const r = await post("/auth/register", { ...v, referralCode: v.referralCode || sp.get("ref") || undefined });
    setDone({ needsVerification: !!r.needsVerification });
  });
  if (done) return (
    <div className="space-y-5 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600"><CheckCircle2 size={34} /></span>
      <h1 className="display text-3xl">Registration submitted</h1>
      <p className="text-brand-violet/70">Your student account has been successfully created. Your registration is currently under administrative verification. Once your account is approved, you will receive access to the Student Portal.</p>
      {done.needsVerification && <p className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">We also sent a verification link to your email. Open it first, then log in.</p>}
      <Link href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="btn-primary w-full">Log in to check your status</Link>
    </div>);
  const e = (k: string) => clientErr[k] ?? s.fields[k]?.[0];
  return (
    <form onSubmit={(ev) => {
      ev.preventDefault(); const v = fd(ev); const err: Record<string, string> = {};
      if (!/^\d{5}-\d{7}-\d$/.test(v.cnic)) err.cnic = "Enter a valid CNIC (XXXXX-XXXXXXX-X)";
      if (v.password !== v.confirmPassword) err.confirmPassword = "Passwords do not match";
      setClientErr(err); if (Object.keys(err).length) return s.setError("Please correct the highlighted fields."); s.run(v);
    }} className="space-y-4" noValidate>
      <AuthTabs active="register" next={next} />
      <div><h1 className="display text-3xl">Create your student account</h1><p className="mt-2 text-sm text-brand-violet/60">Enter your details exactly as on your official documents — they are used on your certificate and verified by the academy.</p></div>
      {s.error && <Alert>{s.error}</Alert>}
      <Field label="Full name (as per official documents)" error={e("fullName")}><input name="fullName" required minLength={3} autoComplete="name" className="input" /></Field>
      <Field label="Father's full name" error={e("fatherName")}><input name="fatherName" required minLength={3} className="input" /></Field>
      <Field label="CNIC number" error={e("cnic")}><input name="cnic" required inputMode="numeric" placeholder="XXXXX-XXXXXXX-X" value={cnic} onChange={(ev) => setCnic(fmtCnic(ev.target.value))} className="input font-mono" /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Mobile number" error={e("phone")}><input name="phone" type="tel" required placeholder="03XX-XXXXXXX" autoComplete="tel" className="input" /></Field>
        <Field label="Email address" error={e("email")}><input name="email" type="email" required autoComplete="email" className="input" /></Field>
        <Field label="Gender" error={e("gender")}><select name="gender" required defaultValue="" className="input"><option value="" disabled>Select gender</option><option value="MALE">Male</option><option value="FEMALE">Female</option><option value="OTHER">Other</option></select></Field>
        <Field label="Date of birth" error={e("dateOfBirth")}><input name="dateOfBirth" type="date" required max={new Date().toISOString().slice(0, 10)} className="input" /></Field>
        <Field label="Password" error={e("password")}><input name="password" type="password" required minLength={10} autoComplete="new-password" className="input" /></Field>
        <Field label="Confirm password" error={e("confirmPassword")}><input name="confirmPassword" type="password" required minLength={10} autoComplete="new-password" className="input" /></Field>
      </div>
      <p className="text-xs text-brand-violet/50">Password: at least 10 characters, with letters and a number.</p>
      <p className="flex gap-2 rounded-2xl bg-brand-violet/[.05] p-3 text-xs text-brand-violet/65"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-brand-purple" />Your CNIC and personal details are kept private and visible only to authorised academy staff. A profile picture is not needed now — you can add one later.</p>
      <p className="text-xs text-brand-violet/55">By registering you agree to our <Link className="underline" href="/terms">Terms</Link> and <Link className="underline" href="/privacy">Privacy Policy</Link>.</p>
      <button className="btn-primary w-full" disabled={s.pending}>{s.pending ? "Creating account…" : "Create student account"}</button>
    </form>
  );
}
export default function RegisterPage() { return <Suspense><RegisterForm /></Suspense>; }
