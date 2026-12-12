import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, Users, DoorOpen } from "lucide-react";
import { PageHero } from "@/components/PageHero";
export const metadata: Metadata = { title: "Physical Classes", description: "In-person batches at HesoDevix Academy with fixed schedules, limited capacity and attendance tracking.", alternates: { canonical: "/physical-classes" } };
export default function Physical() {
  const items = [[CalendarDays, "Fixed schedules", "Each batch has set weekdays and timings. Holidays are announced in advance."], [Users, "Limited capacity", "Batches have a seat limit so every student gets attention."], [DoorOpen, "Attendance tracked", "Your attendance is recorded and visible in your dashboard."]] as const;
  return (<><PageHero eyebrow="Physical classes" title="Learn in person.">Classroom batches led by the instructor, with the same course content and certificates as online.</PageHero>
    <div className="container-x grid gap-6 py-14 md:grid-cols-3">{items.map(([Icon, t, d]) => (<div key={t} className="card p-6"><Icon className="text-brand-purple" /><h2 className="mt-3 font-semibold">{t}</h2><p className="mt-2 text-sm text-brand-violet/70">{d}</p></div>))}</div>
    <div className="container-x pb-20"><Link href="/courses?mode=PHYSICAL" className="btn-purple">See physical courses</Link></div></>);
}
