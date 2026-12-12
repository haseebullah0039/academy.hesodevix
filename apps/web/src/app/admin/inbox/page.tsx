"use client";
import { post } from "@/lib/api";
import { Badge, PageTitle, Table, dt, useLoad } from "@/components/dash/ui";
export default function Inbox() {
  const { data, reload } = useLoad("/admin/contact-messages");
  return (<><PageTitle title="Contact inbox" /><Table rows={data?.items} empty="No messages" cols={[{ h: "From", c: (m) => <div><p className="font-semibold">{m.name}</p><a className="text-xs text-brand-purple" href={`mailto:${m.email}`}>{m.email}</a></div> },
    { h: "Message", c: (m) => <p className="max-w-md whitespace-pre-wrap">{m.message}</p> }, { h: "Received", c: (m) => dt(m.createdAt) }, { h: "Status", c: (m) => <Badge v={m.handledAt ? "COMPLETED" : "PENDING"} /> },
    { h: "", c: (m) => !m.handledAt && <button className="text-sm font-semibold text-brand-purple" onClick={async () => { await post(`/admin/contact-messages/${m.id}/handled`); reload(); }}>Mark handled</button> }]} /></>);
}
