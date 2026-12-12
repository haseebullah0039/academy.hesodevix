"use client";
import Link from "next/link";
import { Badge, PageTitle, Table, dt, useLoad } from "@/components/dash/ui";
export default function LiveList() {
  const { data, error } = useLoad("/live");
  return (<><PageTitle title="Live Classes" sub="Join online classes when they go live." />{error && <p className="text-red-600">{error}</p>}
    <Table rows={data?.items} empty="No classes scheduled" cols={[{ h: "Class", c: (s) => <span className="font-semibold">{s.title}</span> }, { h: "Course", c: (s) => s.course.title }, { h: "When", c: (s) => dt(s.scheduledAt) },
      { h: "Type", c: (s) => (s.isPhysical ? "Physical" : "Online") }, { h: "Status", c: (s) => <Badge v={s.status} /> },
      { h: "", c: (s) => (s.status === "LIVE" && !s.isPhysical ? <Link href={`/dashboard/live/${s.id}`} className="btn-primary !px-4 !py-2">Join now</Link> : null) }]} /></>);
}
