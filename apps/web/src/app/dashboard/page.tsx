"use client";
import Link from "next/link";
import { ArrowRight, PlayCircle } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Badge, Panel, PageTitle, dt, useLoad } from "@/components/dash/ui";
import { Empty, Spinner } from "@/components/ui/Spinner";

export default function Overview() {
  const { user } = useAuth();
  const courses = useLoad("/me/my-courses"); const live = useLoad("/live");
  const active = courses.data?.items.filter((e: any) => e.status === "ACTIVE") ?? [];
  const upcoming = live.data?.items.filter((s: any) => ["SCHEDULED", "LIVE"].includes(s.status)).slice(0, 4) ?? [];
  return (
    <>
      <PageTitle title={`Welcome, ${user?.fullName.split(" ")[0]}`} sub={`Student ID: ${user?.student?.studentCode ?? "—"}`} />
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel><h2 className="font-semibold">Continue learning</h2>
          {courses.loading ? <Spinner /> : active.length === 0 ? <div className="mt-4"><Empty title="No active courses yet" hint="Browse the catalogue and apply for a course." /><Link href="/courses" className="btn-purple mt-4">Browse courses</Link></div> :
            <ul className="mt-4 space-y-4">{active.map((e: any) => (<li key={e.id} className="flex items-center gap-4 rounded-xl border border-brand-violet/10 p-4">
              <div className="min-w-0 flex-1"><p className="truncate font-semibold">{e.course.title}</p>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-brand-violet/10"><div className="h-full rounded-full bg-gradient-to-r from-brand-purple to-brand-orange transition-all" style={{ width: `${e.progress?.percent ?? 0}%` }} /></div>
                <p className="mt-1 text-xs text-brand-violet/55">{e.progress?.percent ?? 0}% complete</p></div>
              <Link href={`/dashboard/learn/${e.courseId}`} className="btn-purple !px-4 !py-2"><PlayCircle size={16} />Continue</Link></li>))}</ul>}
        </Panel>
        <Panel><div className="flex items-center justify-between"><h2 className="font-semibold">Upcoming classes</h2><Link className="text-sm text-brand-purple" href="/dashboard/live">All <ArrowRight className="inline" size={14} /></Link></div>
          {live.loading ? <Spinner /> : upcoming.length === 0 ? <p className="mt-4 text-sm text-brand-violet/60">No classes scheduled.</p> :
            <ul className="mt-4 space-y-3">{upcoming.map((s: any) => (<li key={s.id} className="rounded-xl border border-brand-violet/10 p-3"><div className="flex items-center justify-between gap-2"><p className="truncate text-sm font-semibold">{s.title}</p><Badge v={s.status} /></div><p className="mt-1 text-xs text-brand-violet/55">{dt(s.scheduledAt)}</p></li>))}</ul>}
        </Panel>
      </div>
    </>
  );
}
