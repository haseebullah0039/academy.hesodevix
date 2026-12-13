"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { get } from "@/lib/api";
import { ApplyPanel } from "@/components/courses/ApplyPanel";
import { Field } from "./ui/Form";
import { Skeleton } from "./ui/Spinner";

/** Public admission application — no account or login. Pick a course (from the database) → mode → batch → details. */
export function AdmissionForm() {
  const sp = useSearchParams();
  const [courses, setCourses] = useState<{ slug: string; title: string }[] | null>(null);
  const [slug, setSlug] = useState(sp.get("course") ?? "");
  const [course, setCourse] = useState<any>(null);
  useEffect(() => { get("/public/courses?pageSize=100").then((r) => setCourses(r.items)).catch(() => setCourses([])); }, []);
  useEffect(() => { setCourse(null); if (slug) get(`/public/courses/${slug}`).then((r) => setCourse(r.course)).catch(() => {}); }, [slug]);
  if (!courses) return <Skeleton className="h-96" />;
  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-brand-violet/10 bg-white p-5 shadow-card sm:p-8">
        <Field label="Which course do you want to join?"><select className="input" value={slug} onChange={(e) => setSlug(e.target.value)}><option value="">Select a course</option>{courses.map((c) => <option key={c.slug} value={c.slug}>{c.title}</option>)}</select></Field>
        {courses.length === 0 && <p className="mt-3 text-sm text-brand-violet/60">No courses are published yet. Message us on WhatsApp and we will help you choose.</p>}
      </div>
      {slug && !course && <Skeleton className="h-96" />}
      {course && <ApplyPanel key={course.id} course={course} />}
    </div>
  );
}
