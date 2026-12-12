"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { get } from "@/lib/api";
import { CourseCard, type CourseCardData } from "./CourseCard";
import { Empty, Skeleton } from "./ui/Spinner";

export function CatalogClient() {
  const sp = useSearchParams(); const router = useRouter();
  const [cats, setCats] = useState<{ slug: string; name: string }[]>([]);
  const [data, setData] = useState<{ items: CourseCardData[]; total: number } | null>(null);
  const [err, setErr] = useState(false);
  const q = sp.get("q") ?? "", category = sp.get("category") ?? "", mode = sp.get("mode") ?? "", level = sp.get("level") ?? "";
  const [text, setText] = useState(q);

  useEffect(() => { get("/public/categories").then((r) => setCats(r.items)).catch(() => {}); }, []);
  useEffect(() => {
    setData(null); setErr(false);
    const p = new URLSearchParams(); if (q) p.set("q", q); if (category) p.set("category", category); if (mode) p.set("mode", mode); if (level) p.set("level", level);
    get(`/public/courses?${p}`).then(setData).catch(() => setErr(true));
  }, [q, category, mode, level]);

  const set = (k: string, v: string) => { const p = new URLSearchParams(sp.toString()); v ? p.set(k, v) : p.delete(k); router.replace(`/courses?${p}`); };

  return (
    <div>
      <form onSubmit={(e) => { e.preventDefault(); set("q", text.trim()); }} className="grid gap-3 md:grid-cols-[1fr_200px_160px_160px]">
        <div className="relative"><Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-violet/40" />
          <input className="input !pl-11" placeholder="Search courses" aria-label="Search courses" value={text} onChange={(e) => setText(e.target.value)} /></div>
        <select className="input" aria-label="Category" value={category} onChange={(e) => set("category", e.target.value)}><option value="">All categories</option>{cats.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
        <select className="input" aria-label="Mode" value={mode} onChange={(e) => set("mode", e.target.value)}><option value="">Any mode</option><option value="ONLINE">Online</option><option value="PHYSICAL">Physical</option></select>
        <select className="input" aria-label="Level" value={level} onChange={(e) => set("level", e.target.value)}><option value="">Any level</option><option value="BEGINNER">Beginner</option><option value="INTERMEDIATE">Intermediate</option><option value="ADVANCED">Advanced</option></select>
      </form>
      <div className="mt-8">
        {err ? <Empty title="Could not load courses" hint="Please refresh the page or try again shortly." />
          : !data ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-80" />)}</div>
          : data.items.length === 0 ? <Empty title="No courses match yet" hint="Try clearing filters. New courses are published regularly." />
          : <><p className="mb-4 text-sm text-brand-violet/60">{data.total} course{data.total === 1 ? "" : "s"}</p>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{data.items.map((c) => <CourseCard key={c.slug} c={c} />)}</div></>}
      </div>
    </div>
  );
}
