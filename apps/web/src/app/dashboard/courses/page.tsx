"use client";
import Link from "next/link";
import { Badge, PageTitle, Table, useLoad } from "@/components/dash/ui";
export default function MyCourses() {
  const { data, error } = useLoad("/me/my-courses");
  return (<><PageTitle title="My Courses" action={<Link href="/courses" className="btn-ghost">Browse more</Link>} />
    {error && <p className="text-red-600">{error}</p>}
    <Table rows={data?.items} empty="You have not applied for any course yet" cols={[
      { h: "Course", c: (e) => <span className="font-semibold">{e.course.title}</span> }, { h: "Mode", c: (e) => e.mode.toLowerCase() }, { h: "Batch", c: (e) => e.batch?.name ?? "—" },
      { h: "Status", c: (e) => <Badge v={e.status} /> }, { h: "Progress", c: (e) => (e.progress ? `${e.progress.percent}%` : "—") },
      { h: "", c: (e) => e.status === "ACTIVE" || e.status === "COMPLETED" ? <Link className="font-semibold text-brand-purple" href={`/dashboard/learn/${e.courseId}`}>Open</Link>
        : e.status === "APPLIED" ? <Link className="font-semibold text-brand-purple" href={`/dashboard/payments?enrollment=${e.id}`}>Pay / details</Link> : null }]} /></>);
}
