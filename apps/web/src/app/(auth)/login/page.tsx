"use client";
import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { post } from "@/lib/api";
import { Alert, Field, fd, useSubmit } from "@/components/ui/Form";
import { homeFor } from "@/lib/auth";

function LoginForm() {
  const next = useSearchParams().get("next");
  const s = useSubmit(async (v: Record<string, string>) => {
    const r = await post("/auth/login", { email: v.email, password: v.password });
    const safe = next && next.startsWith("/") && !next.startsWith("//") ? next : homeFor(r.user.role);
    window.location.href = safe;
  });
  return (
    <form onSubmit={(e) => { e.preventDefault(); s.run(fd(e)); }} className="space-y-5">
      <div><h1 className="text-3xl font-bold">Welcome back</h1><p className="mt-2 text-sm text-brand-violet/60">Student login for admitted students of HesoDevix Academy. Use the access details provided by the academy.</p></div>
      {s.error && <Alert>{s.error}</Alert>}
      <Field label="Email"><input name="email" type="email" required autoComplete="email" className="input" /></Field>
      <Field label="Password"><input name="password" type="password" required autoComplete="current-password" className="input" /></Field>
      <div className="text-right text-sm"><Link href="/forgot-password" className="text-brand-purple hover:underline">Forgot password?</Link></div>
      <button className="btn-purple w-full" disabled={s.pending}>{s.pending ? "Logging in…" : "Log in"}</button>
      <p className="text-center text-sm text-brand-violet/60">Not admitted yet? <Link className="font-semibold text-brand-purple" href="/admissions/apply">Apply for admission</Link></p>
    </form>
  );
}
export default function LoginPage() { return <Suspense><LoginForm /></Suspense>; }
