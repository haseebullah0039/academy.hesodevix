import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/brand";
import { serverGet } from "@/lib/api";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/about", "/courses", "/admissions", "/online-learning", "/physical-classes", "/instructor", "/gallery", "/verify", "/contact", "/faq", "/privacy", "/terms"];
  const data = await serverGet<{ items: { slug: string }[] }>("/public/courses?pageSize=50");
  return [
    ...pages.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...(data?.items ?? []).map((c) => ({ url: `${SITE_URL}/courses/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
