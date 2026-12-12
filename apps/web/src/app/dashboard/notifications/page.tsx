"use client";
import Link from "next/link";
import { post } from "@/lib/api";
import { Panel, PageTitle, dt, useLoad } from "@/components/dash/ui";
import { Empty } from "@/components/ui/Spinner";
export default function Notifications() {
  const { data, reload } = useLoad("/me/notifications");
  return (<><PageTitle title="Notifications" action={<button className="btn-ghost" onClick={async () => { await post("/me/notifications/read"); reload(); }}>Mark all read</button>} />
    {data && !data.items.length ? <Empty title="You're all caught up" /> : <div className="space-y-3">{data?.items.map((n: any) => (<Panel key={n.id} className={n.readAt ? "opacity-70" : "border-l-4 !border-l-brand-orange"}>
      <p className="font-semibold">{n.link ? <Link href={n.link}>{n.title}</Link> : n.title}</p><p className="text-sm text-brand-violet/70">{n.body}</p><p className="mt-1 text-xs text-brand-violet/45">{dt(n.createdAt)}</p></Panel>))}</div>}</>);
}
