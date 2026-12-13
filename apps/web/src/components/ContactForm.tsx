"use client";
import { useState } from "react";
import { post } from "@/lib/api";
import { Alert, Field, fd, useSubmit } from "./ui/Form";
export function ContactForm() {
  const [ok, setOk] = useState(false);
  const s = useSubmit(async (v: Record<string, string>) => { await post("/public/contact", { ...v, phone: v.phone || undefined }); setOk(true); });
  if (ok) return <Alert kind="ok">Thank you — your message has been received. We will reply by email.</Alert>;
  return (
    <form onSubmit={(e) => { e.preventDefault(); s.run(fd(e)); }} className="card space-y-4 rounded-[2rem] p-6 shadow-card sm:p-8">
      {s.error && <Alert>{s.error}</Alert>}
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Name" error={s.fields.name?.[0]}><input name="name" required className="input" /></Field><Field label="Email" error={s.fields.email?.[0]}><input name="email" type="email" required className="input" /></Field></div>
      <Field label="Phone (optional)"><input name="phone" className="input" /></Field>
      <Field label="Message" error={s.fields.message?.[0]}><textarea name="message" required minLength={10} rows={5} className="input" /></Field>
      <button className="btn-primary w-full sm:w-auto" disabled={s.pending}>{s.pending ? "Sending…" : "Send message"}</button>
    </form>);
}
