"use client";
import { useState } from "react";
import { Lock } from "lucide-react";
import { patch, post, upload } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Alert, Field, fd, useSubmit } from "@/components/ui/Form";
import { Panel, PageTitle, useLoad } from "@/components/dash/ui";

const dob = (d?: string | null) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "—");

export default function Profile() {
  const { user, refresh } = useAuth(); const [ok, setOk] = useState("");
  const prof = useLoad("/me/profile"); const p = prof.data?.profile;
  const save = useSubmit(async (v: Record<string, string>) => { const b: any = {}; for (const [k, x] of Object.entries(v)) if (x !== undefined) b[k] = x; await patch("/me/profile", b); setOk("Profile saved"); prof.reload(); });
  const pw = useSubmit(async (v: Record<string, string>) => { await post("/auth/change-password", { current: v.current, password: v.password }); window.location.href = "/login"; });
  const av = useSubmit(async (f: FormData) => { await upload("/me/avatar", f); setOk("Photo updated"); refresh(); });
  if (!user || !p) return null;
  const locked: [string, string][] = [["Registration ID", p.studentCode], ["Full name", p.fullName], ["Father's name", p.fatherName ?? "—"], ["CNIC", p.cnic ?? "—"], ["Gender", p.gender ?? "—"], ["Date of birth", dob(p.dateOfBirth)], ["Mobile", p.phone ?? "—"], ["Email", p.email]];
  return (<><PageTitle title="My Profile" sub={`Student ID ${p.studentCode ?? ""} · ${user.email}`} />
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-6">
        <Panel><h2 className="flex items-center gap-2 font-semibold"><Lock size={16} className="text-brand-purple" />Registration details</h2>
          <p className="mt-1 text-xs text-brand-violet/55">These verified details appear on your certificate and cannot be edited here. To correct a mistake, contact the academy administration.</p>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">{locked.map(([k, v]) => (<div key={k} className="rounded-xl bg-brand-ivory px-3 py-2"><dt className="text-xs uppercase tracking-wide text-brand-violet/50">{k}</dt><dd className="break-words text-sm font-semibold">{v}</dd></div>))}</dl></Panel>
        <Panel><h2 className="font-semibold">Profile picture</h2><p className="mt-1 text-xs text-brand-violet/55">Optional — add or change it any time.</p>
          <div className="mt-3 flex items-center gap-4">{p.avatarUrl ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.avatarUrl} alt="Your profile" className="h-16 w-16 rounded-full object-cover" /> : <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-violet/10 text-xl font-bold text-brand-purple">{user.fullName[0]}</span>}
            <form className="flex flex-wrap items-center gap-3" onSubmit={(e) => { e.preventDefault(); av.run(new FormData(e.currentTarget)); }}>
              <input type="file" name="file" accept="image/png,image/jpeg,image/webp" required className="text-sm" /><button className="btn-ghost" disabled={av.pending}>Upload</button></form></div>{av.error && <div className="mt-3"><Alert>{av.error}</Alert></div>}</Panel>
      </div>
      <div className="space-y-6">
        <Panel><h2 className="font-semibold">Complete your profile</h2>
          <form key={p.city + p.address} className="mt-4 space-y-4" onSubmit={(e) => { e.preventDefault(); setOk(""); save.run(fd(e)); }}>{save.error && <Alert>{save.error}</Alert>}{ok && <Alert kind="ok">{ok}</Alert>}
            <Field label="Address"><input name="address" defaultValue={p.address ?? ""} className="input" /></Field>
            <div className="grid gap-4 sm:grid-cols-3"><Field label="City"><input name="city" defaultValue={p.city ?? ""} className="input" /></Field><Field label="Province"><input name="province" defaultValue={p.province ?? ""} className="input" /></Field><Field label="Postal code"><input name="postalCode" defaultValue={p.postalCode ?? ""} className="input" /></Field></div>
            <div className="grid gap-4 sm:grid-cols-2"><Field label="Emergency contact name"><input name="emergencyName" defaultValue={p.emergencyName ?? ""} className="input" /></Field><Field label="Emergency contact number"><input name="emergencyPhone" defaultValue={p.emergencyPhone ?? ""} className="input" /></Field></div>
            <Field label="Educational background"><textarea name="education" rows={3} defaultValue={p.education ?? ""} className="input" placeholder="Qualification, institution, year" /></Field>
            <Field label="Additional personal information"><textarea name="additionalInfo" rows={3} defaultValue={p.additionalInfo ?? ""} className="input" /></Field>
            <button className="btn-primary" disabled={save.pending}>{save.pending ? "Saving…" : "Save profile"}</button></form></Panel>
        <Panel><h2 className="font-semibold">Change password</h2><form className="mt-3 space-y-3" onSubmit={(e) => { e.preventDefault(); pw.run(fd(e)); }}>{pw.error && <Alert>{pw.error}</Alert>}
          <input name="current" type="password" placeholder="Current password" required className="input" autoComplete="current-password" /><input name="password" type="password" placeholder="New password (10+ chars)" required minLength={10} className="input" autoComplete="new-password" />
          <button className="btn-ghost" disabled={pw.pending}>Update password</button></form></Panel></div></div></>);
}
