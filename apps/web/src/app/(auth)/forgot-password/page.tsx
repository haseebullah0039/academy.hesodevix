"use client";
import { useState } from "react";
import { post } from "@/lib/api";
import { Alert, Field, fd, useSubmit } from "@/components/ui/Form";

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const s = useSubmit(async (v: Record<string, string>) => { await post("/auth/forgot-password", { email: v.email }); setSent(true); });
  return (
    <form onSubmit={(e) => { e.preventDefault(); s.run(fd(e)); }} className="space-y-5">
      <h1 className="text-3xl font-bold">Reset your password</h1>
      {sent ? <Alert kind="ok">If an account exists for that email, a reset link has been sent. It is valid for one hour.</Alert> : <>
        {s.error && <Alert>{s.error}</Alert>}
        <Field label="Email"><input name="email" type="email" required className="input" /></Field>
        <button className="btn-purple w-full" disabled={s.pending}>{s.pending ? "Sending…" : "Send reset link"}</button></>}
    </form>
  );
}
