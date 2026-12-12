"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { post } from "@/lib/api";
import { Alert, Field, fd, useSubmit } from "@/components/ui/Form";

function RegisterForm() {
  const sp = useSearchParams();
  const [done, setDone] = useState<null | boolean>(null);
  const s = useSubmit(async (v: Record<string, string>) => {
    const r = await post("/auth/register", { ...v, referralCode: v.referralCode || sp.get("ref") || undefined, phone: v.phone || undefined, education: v.education || undefined, city: v.city || undefined });
    setDone(r.needsVerification);
  });
  if (done !== null) return (
    <div className="space-y-4"><h1 className="text-3xl font-bold">{done ? "Check your email" : "Account created"}</h1>
      <p className="text-brand-violet/70">{done ? "We sent a verification link to your email. Open it to activate your account." : "Your account is ready."}</p>
      {!done && <Link href={`/login${sp.get("next") ? `?next=${encodeURIComponent(sp.get("next")!)}` : ""}`} className="btn-purple">Log in</Link>}</div>
  );
  const e = s.fields;
  return (
    <form onSubmit={(ev) => { ev.preventDefault(); s.run(fd(ev)); }} className="space-y-4">
      <div><h1 className="text-3xl font-bold">Create your student account</h1><p className="mt-2 text-sm text-brand-violet/60">You will get a unique student ID after registration.</p></div>
      {s.error && <Alert>{s.error}</Alert>}
      <Field label="Full name" error={e.fullName?.[0]}><input name="fullName" required minLength={2} autoComplete="name" className="input" /></Field>
      <Field label="Email" error={e.email?.[0]}><input name="email" type="email" required autoComplete="email" className="input" /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Phone / WhatsApp" error={e.phone?.[0]}><input name="phone" type="tel" autoComplete="tel" className="input" /></Field>
        <Field label="City"><input name="city" className="input" /></Field></div>
      <Field label="Education (optional)"><input name="education" placeholder="e.g. Intermediate, BS Computer Science" className="input" /></Field>
      <Field label="Preferred learning mode"><select name="preferredMode" className="input"><option value="ONLINE">Online</option><option value="PHYSICAL">Physical classes</option><option value="HYBRID">Both</option></select></Field>
      <Field label="Password" error={e.password?.[0]}><input name="password" type="password" required minLength={10} autoComplete="new-password" className="input" /><p className="mt-1 text-xs text-brand-violet/50">At least 10 characters, with letters and a number.</p></Field>
      <Field label="Referral code (optional)"><input name="referralCode" defaultValue={sp.get("ref") ?? ""} className="input" /></Field>
      <p className="text-xs text-brand-violet/55">By registering you agree to our <Link className="underline" href="/terms">Terms</Link> and <Link className="underline" href="/privacy">Privacy Policy</Link>.</p>
      <button className="btn-purple w-full" disabled={s.pending}>{s.pending ? "Creating account…" : "Create account"}</button>
      <p className="text-center text-sm text-brand-violet/60">Already registered? <Link className="font-semibold text-brand-purple" href="/login">Log in</Link></p>
    </form>
  );
}
export default function RegisterPage() { return <Suspense><RegisterForm /></Suspense>; }
