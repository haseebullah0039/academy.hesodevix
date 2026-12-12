import type { Metadata } from "next";
import Link from "next/link";
import { Video, FileDown, MessagesSquare, ClipboardCheck } from "lucide-react";
import { PageHero } from "@/components/PageHero";
export const metadata: Metadata = { title: "Online Learning", description: "Live video classes, recorded lectures, study materials, assignments, quizzes and instructor chat — all in your HesoDevix Academy dashboard.", alternates: { canonical: "/online-learning" } };
export default function Online() {
  const items = [[Video, "Live classroom", "Join live classes with video, audio, screen sharing and chat from your browser."], [FileDown, "Lectures & materials", "Recorded video lectures and downloadable study materials, available only to enrolled students."],
    [ClipboardCheck, "Assignments & quizzes", "Submit work, take quizzes and track your progress."], [MessagesSquare, "Instructor chat", "Message your instructor privately and get support."]] as const;
  return (<><PageHero eyebrow="Online learning" title="A full classroom in your browser.">No installs needed — just a modern browser and an internet connection.</PageHero>
    <div className="container-x grid gap-6 py-14 sm:grid-cols-2">{items.map(([Icon, t, d]) => (<div key={t} className="card p-6"><Icon className="text-brand-purple" /><h2 className="mt-3 font-semibold">{t}</h2><p className="mt-2 text-sm text-brand-violet/70">{d}</p></div>))}</div>
    <div className="container-x pb-20"><Link href="/courses?mode=ONLINE" className="btn-purple">See online courses</Link></div></>);
}
