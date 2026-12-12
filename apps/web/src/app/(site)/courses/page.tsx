import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogClient } from "@/components/CatalogClient";

export const metadata: Metadata = {
  title: "All Courses", description: "Browse HesoDevix Academy courses in web development, design, video editing, digital marketing, SEO and more — online and physical.",
  alternates: { canonical: "/courses" },
};
export default function CoursesPage() {
  return (
    <>
      <section className="bg-brand-violet pb-16 pt-32 text-white"><div className="container-x"><p className="eyebrow !text-brand-orange">Courses</p>
        <h1 className="mt-3 text-4xl font-bold sm:text-5xl">All courses</h1><p className="mt-3 max-w-2xl text-white/70">Filter by category, learning mode and level.</p></div></section>
      <div className="container-x py-12"><Suspense><CatalogClient /></Suspense></div>
    </>
  );
}
