"use client";
import { PageTitle, Table, dt, useLoad } from "@/components/dash/ui";
export default function Audit() {
  const { data } = useLoad("/admin/audit-logs");
  return (<><PageTitle title="Admin activity logs" sub="Every sensitive action is recorded with the actor and IP." /><Table rows={data?.items} empty="No activity recorded yet" cols={[{ h: "When", c: (l) => dt(l.createdAt) }, { h: "Who", c: (l) => l.actor ? `${l.actor.fullName} (${l.actor.role})` : "system" },
    { h: "Action", c: (l) => <code className="text-xs">{l.action}</code> }, { h: "Entity", c: (l) => `${l.entity}${l.entityId ? ` · ${l.entityId.slice(0, 8)}` : ""}` }, { h: "IP", c: (l) => l.ip ?? "—" }]} /></>);
}
