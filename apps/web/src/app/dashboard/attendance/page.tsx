"use client";
import { Badge, PageTitle, Table, dt, useLoad } from "@/components/dash/ui";
export default function Attendance() {
  const { data } = useLoad("/me/attendance");
  return (<><PageTitle title="Attendance" /><Table rows={data?.items} empty="No attendance records yet" cols={[{ h: "Class", c: (a) => a.session.title }, { h: "Course", c: (a) => a.session.course.title }, { h: "Date", c: (a) => dt(a.session.scheduledAt) }, { h: "Status", c: (a) => <Badge v={a.status} /> }]} /></>);
}
