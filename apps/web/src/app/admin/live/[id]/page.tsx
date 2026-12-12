"use client";
import { use, useEffect, useState } from "react";
import { get, post } from "@/lib/api";
import { ClassroomRoom } from "@/components/live/ClassroomRoom";
import { Panel } from "@/components/dash/ui";

/** Host view: LiveKit room plus the waiting-room admission queue. */
export default function HostRoom({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params); const [waiting, setWaiting] = useState<any[]>([]);
  useEffect(() => { const t = setInterval(() => get(`/live/${id}/waiting`).then((r) => setWaiting(r.items)).catch(() => {}), 3000); return () => clearInterval(t); }, [id]);
  return (<div className="grid gap-4 xl:grid-cols-[1fr_280px]"><ClassroomRoom sessionId={id} host />
    <Panel className="h-fit"><h2 className="font-semibold">Waiting room ({waiting.length})</h2>
      {waiting.length === 0 ? <p className="mt-3 text-sm text-brand-violet/55">Nobody is waiting.</p> : <ul className="mt-3 space-y-2">{waiting.map((w) => (<li key={w.userId} className="flex items-center justify-between gap-2 text-sm"><span className="truncate">{w.user.fullName}</span>
        <button className="btn-primary !px-3 !py-1.5" onClick={async () => { await post(`/live/${id}/admit`, { userId: w.userId }); setWaiting(waiting.filter((x) => x.userId !== w.userId)); }}>Admit</button></li>))}</ul>}</Panel></div>);
}
