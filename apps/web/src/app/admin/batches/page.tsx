"use client";
import { del, post } from "@/lib/api";
import { AutoForm } from "@/components/admin/AutoForm";
import { Badge, Panel, PageTitle, Table, dt, useLoad } from "@/components/dash/ui";
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function Batches() {
  const b = useLoad("/admin/batches"); const rooms = useLoad("/admin/classrooms"); const courses = useLoad("/manage/courses"); const hol = useLoad("/admin/holidays");
  return (<><PageTitle title="Batches, classrooms & holidays" />
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel><h2 className="mb-4 font-semibold">New classroom</h2><AutoForm cta="Add classroom" onDone={rooms.reload} submit={(v) => post("/admin/classrooms", v)} fields={[{ name: "name", label: "Name", required: true }, { name: "capacity", label: "Capacity", type: "number", required: true }, { name: "location", label: "Location" }]} />
        <ul className="mt-4 text-sm">{rooms.data?.items.map((r: any) => <li key={r.id}>• {r.name} — seats {r.capacity}</li>)}</ul></Panel>
      <Panel><h2 className="mb-4 font-semibold">Holidays</h2><AutoForm cta="Add holiday" onDone={hol.reload} submit={(v) => post("/admin/holidays", v)} fields={[{ name: "date", label: "Date", type: "date", required: true }, { name: "title", label: "Title", required: true }]} />
        <ul className="mt-4 space-y-1 text-sm">{hol.data?.items.map((h: any) => <li key={h.id} className="flex justify-between">{new Date(h.date).toLocaleDateString()} — {h.title}<button className="text-red-600" onClick={async () => { await del(`/admin/holidays/${h.id}`); hol.reload(); }}>Remove</button></li>)}</ul></Panel>
    </div>
    <Panel className="my-6"><h2 className="mb-4 font-semibold">New batch</h2>{courses.data && <AutoForm cta="Create batch" onDone={b.reload} submit={(v) => post("/admin/batches", { ...v, startDate: v.startDate, schedules: v.weekday !== undefined && v.startTime && v.endTime ? [{ weekday: Number(v.weekday), startTime: v.startTime, endTime: v.endTime }] : [] })} fields={[
      { name: "courseId", label: "Course", type: "select", required: true, options: courses.data.items.map((c: any) => [c.id, c.title]) }, { name: "name", label: "Batch name", required: true },
      { name: "mode", label: "Mode", type: "select", required: true, def: "PHYSICAL", options: [["PHYSICAL", "Physical"], ["ONLINE", "Online"], ["HYBRID", "Hybrid"]] }, { name: "capacity", label: "Capacity", type: "number", required: true },
      { name: "startDate", label: "Start date", type: "date", required: true }, { name: "classroomId", label: "Classroom", type: "select", options: (rooms.data?.items ?? []).map((r: any) => [r.id, r.name]) },
      { name: "weekday", label: "Class day", type: "select", options: DAYS.map((d, i) => [String(i), d]) }, { name: "startTime", label: "Start time", type: "time" }, { name: "endTime", label: "End time", type: "time" }]} />}</Panel>
    <Table rows={b.data?.items} empty="No batches yet" cols={[{ h: "Batch", c: (x) => <span className="font-semibold">{x.name}</span> }, { h: "Course", c: (x) => x.course.title }, { h: "Starts", c: (x) => dt(x.startDate) }, { h: "Seats", c: (x) => `${x._count.enrollments}/${x.capacity}` },
      { h: "Room", c: (x) => x.classroom?.name ?? "—" }, { h: "Schedule", c: (x) => x.schedules.map((s: any) => `${DAYS[s.weekday]} ${s.startTime}-${s.endTime}`).join(", ") || "—" }, { h: "Status", c: (x) => <Badge v={x.isActive ? "ACTIVE" : "ARCHIVED"} /> }]} /></>);
}
