"use client";
import { useState } from "react";
import { post } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { AutoForm } from "@/components/admin/AutoForm";
import { Badge, Panel, PageTitle, Table, dt, useLoad } from "@/components/dash/ui";

export default function Students() {
  const { user } = useAuth(); const [q, setQ] = useState(""); const [role, setRole] = useState("");
  const { data, reload } = useLoad(`/admin/users?${new URLSearchParams({ ...(q ? { q } : {}), ...(role ? { role } : {}) })}`);
  const [add, setAdd] = useState(false);
  return (<><PageTitle title="Students & users" action={user?.role === "SUPER_ADMIN" ? <button className="btn-purple" onClick={() => setAdd(!add)}>Add instructor / admin</button> : undefined} />
    {add && <Panel className="mb-6"><AutoForm cta="Create account" onDone={reload} submit={(v) => post("/admin/users", v)} fields={[{ name: "fullName", label: "Full name", required: true }, { name: "email", label: "Email", type: "email", required: true },
      { name: "password", label: "Temporary password (12+ chars)", type: "password", required: true }, { name: "role", label: "Role", type: "select", required: true, options: [["INSTRUCTOR", "Instructor"], ["ADMIN", "Admin"]] },
      { name: "designation", label: "Designation (instructors)" }, { name: "expertise", label: "Expertise (one per line)", type: "lines" }, { name: "portfolioUrl", label: "Portfolio URL" }, { name: "bio", label: "Bio", type: "textarea" }]} /></Panel>}
    <div className="mb-4 flex gap-3"><input className="input max-w-xs" placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} />
      <select className="input max-w-[180px]" value={role} onChange={(e) => setRole(e.target.value)}><option value="">All roles</option>{["STUDENT", "INSTRUCTOR", "ADMIN", "SUPER_ADMIN"].map((r) => <option key={r}>{r}</option>)}</select></div>
    <Table rows={data?.items} cols={[{ h: "Name", c: (u) => <span className="font-semibold">{u.fullName}</span> }, { h: "ID", c: (u) => u.student?.studentCode ?? "—" }, { h: "Email", c: (u) => u.email }, { h: "Role", c: (u) => u.role }, { h: "Status", c: (u) => <Badge v={u.status} /> },
      { h: "Last login", c: (u) => (u.lastLoginAt ? dt(u.lastLoginAt) : "—") },
      { h: "", c: (u) => u.role === "SUPER_ADMIN" ? null : <button className="text-sm font-semibold text-brand-purple" onClick={async () => { try { await post(`/admin/users/${u.id}/status`, { status: u.status === "SUSPENDED" ? "ACTIVE" : "SUSPENDED" }); reload(); } catch (e: any) { alert(e.message); } }}>{u.status === "SUSPENDED" ? "Reactivate" : "Suspend"}</button> }]} /></>);
}
