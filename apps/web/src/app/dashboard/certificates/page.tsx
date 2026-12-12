"use client";
import { Download } from "lucide-react";
import { Panel, PageTitle, dt, useLoad } from "@/components/dash/ui";
import { Empty } from "@/components/ui/Spinner";
export default function Certificates() {
  const { data } = useLoad("/me/certificates");
  return (<><PageTitle title="Certificates" sub="Complete a course to earn a verifiable certificate." />
    {data && !data.items.length ? <Empty title="No certificates yet" hint="Finish the required lessons in a course, then generate your certificate from the course page." /> :
      <div className="grid gap-5 md:grid-cols-2">{data?.items.map((c: any) => (<Panel key={c.id}><p className="font-semibold">{c.course.title}</p><p className="mt-1 font-mono text-xs text-brand-violet/60">{c.code}</p><p className="text-xs text-brand-violet/50">Issued {dt(c.issuedAt)}</p>
        <a className="btn-purple mt-4" href={`/api/me/certificates/${c.id}/pdf`}><Download size={16} />Download PDF</a></Panel>))}</div>}</>);
}
