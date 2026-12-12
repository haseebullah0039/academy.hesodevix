"use client";
import { useState } from "react";
import { patch, post, upload } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Alert, Field, fd, useSubmit } from "@/components/ui/Form";
import { Panel, PageTitle } from "@/components/dash/ui";

export default function Profile() {
  const { user, refresh } = useAuth(); const [ok, setOk] = useState("");
  const save = useSubmit(async (v: Record<string, string>) => { const b: any = {}; for (const [k, x] of Object.entries(v)) if (x) b[k] = x; await patch("/me/profile", b); setOk("Profile saved"); refresh(); });
  const pw = useSubmit(async (v: Record<string, string>) => { await post("/auth/change-password", { current: v.current, password: v.password }); window.location.href = "/login"; });
  const av = useSubmit(async (f: FormData) => { await upload("/me/avatar", f); setOk("Photo updated"); refresh(); });
  if (!user) return null;
  return (<><PageTitle title="My Profile" sub={`Student ID ${user.student?.studentCode ?? ""} · ${user.email}`} />
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel><form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setOk(""); save.run(fd(e)); }}>{save.error && <Alert>{save.error}</Alert>}{ok && <Alert kind="ok">{ok}</Alert>}
        <Field label="Full name"><input name="fullName" defaultValue={user.fullName} className="input" /></Field><Field label="Phone"><input name="phone" className="input" /></Field>
        <Field label="City"><input name="city" className="input" /></Field><Field label="Education"><input name="education" className="input" /></Field><Field label="Institution"><input name="institution" className="input" /></Field>
        <Field label="Preferred mode"><select name="preferredMode" className="input"><option value="">Keep current</option><option value="ONLINE">Online</option><option value="PHYSICAL">Physical</option><option value="HYBRID">Both</option></select></Field>
        <button className="btn-purple" disabled={save.pending}>Save changes</button></form></Panel>
      <div className="space-y-6">
        <Panel><h2 className="font-semibold">Profile picture</h2><form className="mt-3 flex items-center gap-3" onSubmit={(e) => { e.preventDefault(); av.run(new FormData(e.currentTarget)); }}>
          <input type="file" name="file" accept="image/png,image/jpeg,image/webp" required className="text-sm" /><button className="btn-ghost" disabled={av.pending}>Upload</button></form>{av.error && <Alert>{av.error}</Alert>}</Panel>
        <Panel><h2 className="font-semibold">Change password</h2><form className="mt-3 space-y-3" onSubmit={(e) => { e.preventDefault(); pw.run(fd(e)); }}>{pw.error && <Alert>{pw.error}</Alert>}
          <input name="current" type="password" placeholder="Current password" required className="input" autoComplete="current-password" /><input name="password" type="password" placeholder="New password (10+ chars)" required minLength={10} className="input" autoComplete="new-password" />
          <button className="btn-ghost" disabled={pw.pending}>Update password</button></form></Panel></div></div></>);
}
