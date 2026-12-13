"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { post } from "@/lib/api";
import { Alert, Field, fd, useSubmit } from "@/components/ui/Form";
import { homeFor } from "@/lib/auth";
import { AuthTabs } from "@/components/auth/AuthTabs";

function LoginForm() {
  const next = useSearchParams().get("next"); const [show, setShow] = useState(false);
  const s = useSubmit(async (v: Record<string, string>) => {
    const r = await post("/auth/login", { email: v.email, password: v.password });
    const safe = next && next.startsWith("/") && !next.startsWith("//") ? next : homeFor(r.user.role);
    window.location.href = safe;
  });
  return (
    <form onSubmit={(e) => { e.preventDefault(); s.run(fd(e)); }} className="space-y-5">
      <AuthTabs active="login" next={next} />
      <div><h1 className="display text-3xl">Welcome back</h1><p className="mt-2 text-sm text-brand-violet/60">Log in with your email and password. Staff and administrators use the same form.</p></div>
      {s.error && <Alert>{s.error}</Alert>}
      <Field label="Email"><div className="relative"><Mail size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-brand-violet/40" /><input name="email" type="email" required autoComplete="email" placeholder="you@example.com" className="input !pl-11" /></div></Field>
      <Field label="Password"><div className="relative"><Lock size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-brand-violet/40" /><input name="password" type={show ? "text" : "password"} required autoComplete="current-password" placeholder="Your password" className="input !pl-11 !pr-12" /><button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-brand-violet/50 hover:text-brand-purple">{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></Field>
      <div className="text-right text-sm"><Link href="/forgot-password" className="text-brand-purple hover:underline">Forgot password?</Link></div>
      <button className="btn-primary w-full" disabled={s.pending}>{s.pending ? "Logging in…" : "Log in"}</button>
      <p className="text-center text-sm text-brand-violet/60">New student? <Link className="font-semibold text-brand-purple" href="/register">Create a student account</Link> · <Link className="font-semibold text-brand-purple" href="/admissions/apply">Apply for a course</Link></p>
    </form>
  );
}
export default function LoginPage() { return <Suspense><LoginForm /></Suspense>; }
