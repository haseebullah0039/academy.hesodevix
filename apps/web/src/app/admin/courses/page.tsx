"use client";
import Link from "next/link";
import { useState } from "react";
import { del, post } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { AutoForm } from "@/components/admin/AutoForm";
import { Badge, Panel, PageTitle, Table, money, useLoad } from "@/components/dash/ui";

export default function Courses() {
  const { user } = useAuth(); const staff = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
  const { data, reload } = useLoad("/manage/courses"); const cats = useLoad(staff ? "/manage/categories" : null); const ins = useLoad(staff ? "/public/instructors" : null);
  const [show, setShow] = useState(false);
  return (<><PageTitle title="Courses" action={staff ? <button className="btn-purple" onClick={() => setShow(!show)}>{show ? "Close" : "New course"}</button> : undefined} />
    {show && cats.data && (<Panel className="mb-6"><AutoForm cta="Create draft course" onDone={() => { reload(); setShow(false); }} submit={(v) => post("/manage/courses", v)} fields={[
      { name: "title", label: "Title", required: true }, { name: "categoryId", label: "Category", type: "select", required: true, options: cats.data.items.map((c: any) => [c.id, c.name]) },
      { name: "subtitle", label: "Subtitle" }, { name: "mode", label: "Mode", type: "select", required: true, def: "HYBRID", options: [["ONLINE", "Online"], ["PHYSICAL", "Physical"], ["HYBRID", "Online & physical"]] },
      { name: "level", label: "Level", type: "select", required: true, def: "BEGINNER", options: [["BEGINNER", "Beginner"], ["INTERMEDIATE", "Intermediate"], ["ADVANCED", "Advanced"]] },
      { name: "durationWeeks", label: "Duration (weeks)", type: "number" }, { name: "onlinePriceCents", label: "Online fee (PKR)", type: "cents" }, { name: "physicalPriceCents", label: "Physical fee (PKR)", type: "cents", hint: "Fees are set by you; the system never invents prices." }, { name: "priceCents", label: "Legacy single price (PKR) — 0 for none", type: "cents", required: true, def: 0 },
      { name: "description", label: "Description", type: "textarea", required: true }, { name: "outcomes", label: "What students learn (one per line)", type: "lines" }, { name: "requirements", label: "Requirements (one per line)", type: "lines" }]} /></Panel>)}
    <Table rows={data?.items} empty="No courses yet" cols={[{ h: "Title", c: (c) => <Link className="font-semibold text-brand-purple" href={`/admin/courses/${c.id}`}>{c.title}</Link> }, { h: "Category", c: (c) => c.category.name },
      { h: "Online / Physical", c: (c) => c.isFree ? "Free" : `${c.onlinePriceCents == null ? "—" : money(c.onlinePriceCents, c.currency)} / ${c.physicalPriceCents == null ? "—" : money(c.physicalPriceCents, c.currency)}` }, { h: "Enrolled", c: (c) => c._count.enrollments }, { h: "Status", c: (c) => <Badge v={c.status} /> },
      { h: "", c: (c) => staff ? (<div className="flex gap-3 text-sm font-semibold"><Link className="text-brand-purple" href={`/admin/courses/${c.id}/preview`}>Preview</Link>
        {c.status !== "PUBLISHED" && <button className="text-emerald-700" onClick={async () => { try { await post(`/manage/courses/${c.id}/status`, { status: "PUBLISHED" }); reload(); } catch (e: any) { alert(e.message); } }}>Publish</button>}
        {c.status === "PUBLISHED" && <button className="text-amber-700" onClick={async () => { await post(`/manage/courses/${c.id}/status`, { status: "ARCHIVED" }); reload(); }}>Archive</button>}
        <button className="text-red-600" onClick={async () => { if (confirm(`Delete "${c.title}"?`)) { try { await del(`/manage/courses/${c.id}`); reload(); } catch (e: any) { alert(e.message); } } }}>Delete</button></div>) : null }]} />
    {staff && ins.data && <p className="mt-4 text-xs text-brand-violet/50">Assign an instructor from the course editor.</p>}</>);
}
