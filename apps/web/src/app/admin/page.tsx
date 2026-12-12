"use client";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { Panel, PageTitle, useLoad } from "@/components/dash/ui";
import { Spinner } from "@/components/ui/Spinner";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function AdminHome() {
  const { user } = useAuth(); const r = useRouter();
  const staff = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
  const { data } = useLoad(staff ? "/admin/stats" : null);
  useEffect(() => { if (user && !staff) r.replace("/admin/courses"); }, [user, staff, r]);
  if (!staff) return <Spinner />;
  const cards = [["Students", data?.students, "/admin/students"], ["Published courses", data?.courses, "/admin/courses"], ["Enrollments to review", data?.pendingEnrollments, "/admin/enrollments"],
    ["Payments to verify", data?.pendingPayments, "/admin/payments"], ["Upcoming sessions", data?.upcomingSessions, "/admin/live"]] as const;
  return (<><PageTitle title="Overview" sub="Live figures from the database." />
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">{cards.map(([l, v, h]) => (<Link key={l} href={h}><Panel className="transition hover:-translate-y-0.5 hover:shadow-glow"><p className="text-sm text-brand-violet/60">{l}</p><p className="mt-2 text-3xl font-extrabold text-brand-purple">{v ?? "…"}</p></Panel></Link>))}</div></>);
}
