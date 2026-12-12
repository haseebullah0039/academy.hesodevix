"use client";
import { del, patch, post } from "@/lib/api";
import { AutoForm } from "@/components/admin/AutoForm";
import { Badge, Panel, PageTitle, Table, useLoad } from "@/components/dash/ui";
export default function Categories() {
  const { data, reload } = useLoad("/manage/categories");
  return (<><PageTitle title="Course categories" />
    <Panel className="mb-6"><h2 className="mb-4 font-semibold">New category</h2><AutoForm cta="Create category" onDone={reload} submit={(v) => post("/manage/categories", v)}
      fields={[{ name: "name", label: "Name", required: true }, { name: "icon", label: "Icon (optional)" }, { name: "description", label: "Description", type: "textarea" }, { name: "sortOrder", label: "Sort order", type: "number", def: 0 }]} /></Panel>
    <Table rows={data?.items} cols={[{ h: "Name", c: (c) => <span className="font-semibold">{c.name}</span> }, { h: "Courses", c: (c) => c._count.courses }, { h: "Status", c: (c) => <Badge v={c.status} /> },
      { h: "", c: (c) => (<div className="flex gap-3 text-sm font-semibold"><button className="text-brand-purple" onClick={async () => { await patch(`/manage/categories/${c.id}`, { status: c.status === "PUBLISHED" ? "ARCHIVED" : "PUBLISHED" }); reload(); }}>{c.status === "PUBLISHED" ? "Archive" : "Publish"}</button>
        <button className="text-red-600" onClick={async () => { if (confirm(`Delete ${c.name}?`)) { try { await del(`/manage/categories/${c.id}`); reload(); } catch (e: any) { alert(e.message); } } }}>Delete</button></div>) }]} /></>);
}
