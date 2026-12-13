"use client";
import { use } from "react";
import Link from "next/link";
import { CourseView } from "@/components/courses/CourseView";
import { Alert } from "@/components/ui/Form";
import { Spinner } from "@/components/ui/Spinner";
import { useLoad } from "@/components/dash/ui";

export default function Preview({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, error } = useLoad(`/manage/courses/${id}/preview`);
  if (error) return <Alert>{error}</Alert>;
  if (!data) return <Spinner />;
  return (<><Link href={`/admin/courses/${id}`} className="mb-4 inline-block text-sm font-semibold text-brand-purple">← Back to course editor</Link>
    <div className="-mx-4 overflow-hidden rounded-2xl border border-brand-violet/10 bg-brand-ivory sm:-mx-0"><CourseView course={data.course} preview /></div></>);
}
