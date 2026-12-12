"use client";
import { put } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { AutoForm } from "@/components/admin/AutoForm";
import { Panel, PageTitle, useLoad } from "@/components/dash/ui";
import { Spinner } from "@/components/ui/Spinner";

export default function SettingsPage() {
  const { user } = useAuth(); const { data, reload } = useLoad("/admin/settings"); const refs = useLoad("/admin/referrals");
  if (!data) return <Spinner />; const s = data.settings;
  return (<><PageTitle title="Academy settings" />
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel><h2 className="mb-4 font-semibold">General</h2><AutoForm reset={false} onDone={reload} submit={(v) => put("/admin/settings", v)} fields={[
        { name: "academy.name", label: "Academy name", def: s["academy.name"] ?? "HesoDevix Academy" }, { name: "academy.tagline", label: "Tagline", def: s["academy.tagline"] },
        { name: "academy.contactEmail", label: "Contact email", def: s["academy.contactEmail"] ?? "contact@hesodevixstudio.com" }, { name: "academy.phone", label: "Phone", def: s["academy.phone"] }, { name: "academy.address", label: "Address", type: "textarea", def: s["academy.address"] }]} /></Panel>
      <Panel><h2 className="mb-1 font-semibold">Affiliate / referral programme</h2><p className="mb-4 text-sm text-brand-violet/60">Disabled by default. {user?.role !== "SUPER_ADMIN" && "Only a Super Admin can change this."}</p>
        {user?.role === "SUPER_ADMIN" ? <AutoForm reset={false} onDone={reload} submit={(v) => put("/admin/settings", { "affiliate.enabled": v.enabled, "affiliate.commissionBps": Math.round(Number(v.percent ?? 0) * 100) })} fields={[
          { name: "enabled", label: "Enable referral programme", type: "checkbox", def: s["affiliate.enabled"] }, { name: "percent", label: "Default commission %", type: "number", def: (s["affiliate.commissionBps"] ?? 0) / 100 }]} />
          : <p className="text-sm">Status: {s["affiliate.enabled"] ? "enabled" : "disabled"}</p>}
        <p className="mt-4 text-sm text-brand-violet/60">Recorded referrals: {refs.data?.items.length ?? "…"}</p></Panel>
    </div></>);
}
