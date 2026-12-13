"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { get } from "@/lib/api";
import { CourseCard, type CourseCardData } from "./CourseCard";
import { Empty, Skeleton } from "./ui/Spinner";

type Item = CourseCardData & { category: { slug: string; name: string } };

/** Live catalogue: all published courses, grouped by category (admin-managed), with search and filters. */
export function CatalogClient() {
  const sp = useSearchParams(); const router = useRouter();
  const [cats, setCats] = useState<{ slug: string; name: string }[]>([]);
  const [data, setData] = useState<{ items: Item[]; total: number } | null>(null);
  const [err, setErr] = useState(false);
  const q = sp.get("q") ?? "", category = sp.get("category") ?? "", mode = sp.get("mode") ?? "", level = sp.get("level") ?? "";
  const [text, setText] = useState(q);

  useEffect(() => { get("/public/categories").then((r) => setCats(r.items)).catch(() => {}); }, []);
  useEffect(() => {
    setData(null); setErr(false);
    const p = new URLSearchParams({ pageSize: "100" }); if (q) p.set("q", q); if (category) p.set("category", category); if (mode) p.set("mode", mode); if (level) p.set("level", level);
    get(`/public/courses?${p}`).then(setData).catch(() => setErr(true));
  }, [q, category, mode, level]);

  const set = (k: string, v: string) => { const p = new URLSearchParams(sp.toString()); v ? p.set(k, v) : p.delete(k); router.replace(`/courses?${p}`, { scroll: false }); };
  const groups = useMemo(() => {
    const m = new Map<string, { name: string; items: Item[] }>();
    for (const c of data?.items ?? []) { const g = m.get(c.category.slug) ?? { name: c.category.name, items: [] }; g.items.push(c); m.set(c.category.slug, g); }
    return [...m.entries()];
  }, [data]);

  return (
    <div>
      <form onSubmit={(e) => { e.preventDefault(); set("q", text.trim()); }} className="grid gap-3 md:grid-cols-[1fr_220px_200px_150px]">
        <div className="relative"><Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-violet/40" />
          <input className="input !pl-11" placeholder="Search courses" aria-label="Search courses" value={text} onChange={(e) => setText(e.target.value)} /></div>
        <select className="input" aria-label="Category" value={category} onChange={(e) => set("category", e.target.value)}><option value="">All categories</option>{cats.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
        <select className="input" aria-label="Learning mode" value={mode} onChange={(e) => set("mode", e.target.value)}><option value="">Online or physical</option><option value="ONLINE">Online</option><option value="PHYSICAL">Physical</option></select>
        <select className="input" aria-label="Level" value={level} onChange={(e) => set("level", e.target.value)}><option value="">Any level</option><option value="BEGINNER">Beginner</option><option value="INTERMEDIATE">Intermediate</option><option value="ADVANCED">Advanced</option></select>
      </form>
      <div className="mt-8">
        {err ? <Empty title="Could not load courses" hint="Please refresh the page or try again shortly." />
          : !data ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-96" />)}</div>
          : data.items.length === 0 ? <Empty title="No courses match yet" hint="Try clearing filters. New courses are published regularly." />
          : <div className="space-y-12"><p className="text-sm text-brand-violet/60">{data.total} course{data.total === 1 ? "" : "s"} in {groups.length} categor{groups.length === 1 ? "y" : "ies"}</p>
              {groups.map(([slug, g]) => (<section key={slug} aria-labelledby={`cat-${slug}`}>
                <div className="mb-5 flex items-end justify-between gap-4 border-b border-brand-violet/10 pb-3"><h3 id={`cat-${slug}`} className="display text-2xl sm:text-3xl">{g.name}</h3><span className="text-sm text-brand-violet/50">{g.items.length} course{g.items.length === 1 ? "" : "s"}</span></div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{g.items.map((c) => <CourseCard key={c.slug} c={c} />)}</div></section>))}</div>}
      </div>
    </div>
  );
}
