"use client";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, ImageIcon, Maximize2, Play, X } from "lucide-react";

export type GItem = { id: string; title: string; description?: string | null; type: "IMAGE" | "VIDEO"; category: { slug: string; name: string }; src: string | null; mime?: string | null; embedUrl: string | null; thumb: string | null };
export type GCat = { slug: string; name: string; count: number };

export function GalleryClient({ items, categories }: { items: GItem[]; categories: GCat[] }) {
  const [cat, setCat] = useState("all");
  const [open, setOpen] = useState<number | null>(null);
  const visible = useMemo(() => items.filter((i) => cat === "all" || (cat === "videos" ? i.type === "VIDEO" : i.category.slug === cat)), [items, cat]);
  const tabs = [{ slug: "all", name: "All", count: items.length }, ...categories.filter((c) => c.count > 0 && c.slug !== "videos"), ...(items.some((i) => i.type === "VIDEO") ? [{ slug: "videos", name: "Videos", count: items.filter((i) => i.type === "VIDEO").length }] : [])];
  const move = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + visible.length) % visible.length)), [visible.length]);

  useEffect(() => {
    if (open === null) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); };
    window.addEventListener("keydown", k); document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [open, move]);

  if (!items.length) return (
    <div className="mx-auto max-w-lg rounded-[2rem] border border-dashed border-brand-violet/20 bg-white p-10 text-center">
      <ImageIcon className="mx-auto text-brand-purple" size={40} /><h2 className="display mt-4 text-2xl">The gallery is being prepared</h2>
      <p className="mt-2 text-brand-violet/65">Photos and videos from our events, workshops and classrooms in Chakdara will appear here soon.</p>
    </div>);

  const cur = open !== null ? visible[open] : null;
  return (
    <>
      <div role="tablist" aria-label="Gallery categories" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0 [&::-webkit-scrollbar]:hidden">
        {tabs.map((t) => (
          <button key={t.slug} role="tab" aria-selected={cat === t.slug} onClick={() => setCat(t.slug)}
            className={`shrink-0 whitespace-nowrap rounded-full border px-5 py-2.5 text-sm font-semibold transition ${cat === t.slug ? "border-transparent bg-gradient-to-r from-brand-purple to-brand-violet text-white shadow-glow" : "border-brand-violet/15 bg-white text-brand-violet/70 hover:border-brand-purple hover:text-brand-purple"}`}>
            {t.name} <span className={cat === t.slug ? "text-brand-orange" : "text-brand-violet/35"}>{t.count}</span></button>))}
      </div>

      <motion.ul layout className="mt-10 columns-1 gap-4 sm:columns-2 lg:columns-3 [&>li]:mb-4">
        <AnimatePresence mode="popLayout">
          {visible.map((g, n) => (
            <motion.li layout key={g.id} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="break-inside-avoid">
              <button onClick={() => setOpen(n)} className="group relative block w-full overflow-hidden rounded-3xl bg-brand-ink text-left shadow-card ring-1 ring-brand-violet/10 transition duration-300 hover:-translate-y-1 hover:shadow-glow hover:ring-brand-purple/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple" aria-label={`${g.type === "VIDEO" ? "Play video" : "View image"}: ${g.title}`}>
                {g.type === "IMAGE" && g.src ? <Image src={g.src} alt={g.title} width={800} height={600} unoptimized className="h-auto w-full transition duration-500 group-hover:scale-[1.04]" />
                  : g.thumb ? <Image src={g.thumb} alt={g.title} width={640} height={360} unoptimized className="aspect-video w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
                  : <div className="flex aspect-video w-full items-center justify-center bg-gradient-to-br from-brand-violet to-brand-ink" />}
                {g.type === "VIDEO" && <span className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brand-orange text-brand-ink shadow-lift transition group-hover:scale-110"><Play size={22} className="ml-0.5" fill="currentColor" /></span>}
                {g.type === "IMAGE" && <span aria-hidden className="absolute right-3 top-3 flex h-9 w-9 scale-75 items-center justify-center rounded-full bg-white/90 text-brand-ink opacity-0 transition group-hover:scale-100 group-hover:opacity-100"><Maximize2 size={15} /></span>}
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-ink/95 via-brand-ink/50 to-transparent p-4 pt-14 text-white">
                  <span className="inline-block rounded-full bg-brand-orange px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-brand-ink">{g.category.name}</span>
                  <span className="mt-1.5 block font-semibold leading-snug">{g.title}</span>
                </span>
              </button>
            </motion.li>))}
        </AnimatePresence>
      </motion.ul>

      <AnimatePresence>
        {cur && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label={cur.title} className="fixed inset-0 z-[60] flex flex-col bg-brand-ink/95 backdrop-blur-md" onClick={() => setOpen(null)}>
            <div className="flex items-center justify-between px-5 py-4 text-white" onClick={(e) => e.stopPropagation()}>
              <span className="text-sm text-white/60">{(open ?? 0) + 1} / {visible.length}</span>
              <button onClick={() => setOpen(null)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20" aria-label="Close"><X size={20} /></button>
            </div>
            <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-16" onClick={(e) => e.stopPropagation()}>
              {visible.length > 1 && <button onClick={() => move(-1)} className="absolute left-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:left-5" aria-label="Previous"><ChevronLeft /></button>}
              {cur.type === "IMAGE" && cur.src && /* eslint-disable-next-line @next/next/no-img-element */ <img key={cur.id} src={cur.src} alt={cur.title} className="max-h-full max-w-full rounded-2xl object-contain" />}
              {cur.type === "VIDEO" && cur.embedUrl && <iframe key={cur.id} src={cur.embedUrl} title={cur.title} allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" className="aspect-video w-full max-w-4xl rounded-2xl bg-black" />}
              {cur.type === "VIDEO" && cur.src && <video key={cur.id} src={cur.src} controls autoPlay playsInline className="max-h-full w-full max-w-4xl rounded-2xl bg-black" />}
              {visible.length > 1 && <button onClick={() => move(1)} className="absolute right-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:right-5" aria-label="Next"><ChevronRight /></button>}
            </div>
            <div className="px-5 py-5 text-center text-white" onClick={(e) => e.stopPropagation()}>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-brand-orange">{cur.category.name}</p>
              <h2 className="display mt-1 text-xl">{cur.title}</h2>
              {cur.description && <p className="mx-auto mt-1 max-w-2xl text-sm text-white/65">{cur.description}</p>}
            </div>
          </motion.div>)}
      </AnimatePresence>
    </>
  );
}
