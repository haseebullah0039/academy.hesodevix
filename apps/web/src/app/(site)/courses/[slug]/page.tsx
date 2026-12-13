import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { serverGet } from "@/lib/api";
import { CourseView } from "@/components/courses/CourseView";
import { SITE_URL } from "@/lib/brand";

const load = async (slug: string) => (await serverGet<{ course: any }>(`/public/courses/${slug}`))?.course ?? null;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = await load((await params).slug);
  if (!c) return { title: "Course not found" };
  const title = c.seoTitle || `${c.title} Course in Chakdara & Online | HesoDevix Academy`;
  const description = c.seoDescription || c.subtitle || c.description.slice(0, 160);
  return { title: { absolute: title }, description, alternates: { canonical: `/courses/${c.slug}` },
    openGraph: { title, description, url: `${SITE_URL}/courses/${c.slug}`, ...(c.thumbnailUrl ? { images: [c.thumbnailUrl] } : {}) } };
}

export default async function CourseDetail({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const c = await load(slug);
  if (!c) {
    // Distinguish "unknown course" from "API unreachable" honestly
    if (!(await serverGet("/public/categories"))) return (
      <div className="container-x py-40 text-center"><h1 className="display text-3xl">Course details are temporarily unavailable</h1><p className="mt-3 text-brand-violet/70">Please try again in a few minutes.</p><Link href="/courses" className="btn-primary mt-6 inline-flex">Back to courses</Link></div>);
    notFound();
  }
  return <CourseView course={c} />;
}
