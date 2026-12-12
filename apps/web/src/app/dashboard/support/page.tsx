"use client";
import { useRouter } from "next/navigation";
import { post } from "@/lib/api";
import { Alert, Field, fd, useSubmit } from "@/components/ui/Form";
import { Panel, PageTitle } from "@/components/dash/ui";
export default function Support() {
  const r = useRouter();
  const s = useSubmit(async (v: Record<string, string>) => { await post("/messages/conversations", { type: "SUPPORT", subject: v.subject, message: v.message }); r.push("/dashboard/messages"); });
  return (<><PageTitle title="Support" sub="Send a message to the academy support team. You can also email contact@hesodevixstudio.com." />
    <Panel className="max-w-2xl"><form className="space-y-4" onSubmit={(e) => { e.preventDefault(); s.run(fd(e)); }}>{s.error && <Alert>{s.error}</Alert>}
      <Field label="Subject"><input name="subject" required maxLength={140} className="input" /></Field><Field label="How can we help?"><textarea name="message" required rows={5} className="input" /></Field>
      <button className="btn-purple" disabled={s.pending}>Send to support</button></form></Panel></>);
}
