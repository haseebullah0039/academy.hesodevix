"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { post } from "@/lib/api";
import { Alert, Field, fd, useSubmit } from "@/components/ui/Form";

function Reset() {
  const token = useSearchParams().get("token") ?? "";
  const [ok, setOk] = useState(false);
  const s = useSubmit(async (v: Record<string, string>) => { await post("/auth/reset-password", { token, password: v.password }); setOk(true); });
  if (ok) return (<div className="space-y-4"><h1 className="text-3xl font-bold">Password updated</h1><Link href="/login" className="btn-purple">Log in</Link></div>);
  return (
    <form onSubmit={(e) => { e.preventDefault(); s.run(fd(e)); }} className="space-y-5">
      <h1 className="text-3xl font-bold">Choose a new password</h1>
      {s.error && <Alert>{s.error}</Alert>}
      <Field label="New password" error={s.fields.password?.[0]}><input name="password" type="password" required minLength={10} autoComplete="new-password" className="input" /></Field>
      <button className="btn-purple w-full" disabled={s.pending}>{s.pending ? "Saving…" : "Update password"}</button>
    </form>
  );
}
export default function Page() { return <Suspense><Reset /></Suspense>; }
