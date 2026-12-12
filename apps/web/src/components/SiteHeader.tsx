"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, LogIn } from "lucide-react";
import { homeFor, useAuth } from "@/lib/auth";

const NAV = [["Home", "/"], ["About", "/about"], ["Courses", "/courses"], ["Instructors", "/instructor"], ["Gallery", "/gallery"], ["Verify Certificate", "/verify"], ["Contact", "/contact"]] as const;

/** Full-width glass navigation bar. Fixed, so pages reserve top space in their hero sections. */
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const { user, loading } = useAuth();
  const path = usePathname();

  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => { const f = () => setScrolled(window.scrollY > 24); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [open]);

  const isActive = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));
  const lit = hover ?? NAV.find(([, h]) => isActive(h))?.[1] ?? null;
  const portal = user ? (user.role === "STUDENT" ? ["Student LMS", homeFor(user.role)] : ["Staff Portal", homeFor(user.role)]) : null;

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="relative w-full">
        <div className={`relative flex w-full items-center justify-between gap-3 border-b px-4 text-white backdrop-blur-2xl transition-all duration-500 sm:px-8 xl:px-12 ${scrolled ? "border-white/15 bg-brand-ink/90 py-2 shadow-[0_18px_40px_-18px_rgba(0,0,0,.65)]" : "border-white/10 bg-brand-ink/50 py-3.5"}`}>
          <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-brand-orange/70 to-transparent" />
          <Link href="/" className="flex items-center gap-2.5" aria-label="HesoDevix Academy home">
            <Image src="/brand/logo-icon.png" alt="" width={36} height={36} className="h-9 w-9 rounded-lg" priority />
            <span className="text-[15px] font-bold leading-none tracking-tight sm:text-base">HesoDevix <span className="text-brand-orange">Academy</span></span>
          </Link>

          <nav className="hidden xl:block" aria-label="Main" onMouseLeave={() => setHover(null)}>
            <ul className="flex items-center">
              {NAV.map(([label, href]) => (
                <li key={href} className="relative">
                  <Link href={href} aria-current={isActive(href) ? "page" : undefined} onMouseEnter={() => setHover(href)} onFocus={() => setHover(href)} onBlur={() => setHover(null)}
                    className={`relative z-10 block whitespace-nowrap px-3.5 py-2.5 text-sm font-semibold transition-colors duration-200 ${lit === href ? "text-brand-ink" : "text-white/75"}`}>{label}</Link>
                  {lit === href && <motion.span layoutId="island-pill" className="absolute inset-0 rounded-full bg-white" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                </li>))}
            </ul>
          </nav>

          <div className="flex items-center gap-1.5">
            {!loading && !portal && <Link href="/login" className="hidden items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-white/80 transition hover:text-white xl:inline-flex"><LogIn size={15} />Login</Link>}
            {!loading && (portal
              ? <Link href={portal[1]} className="group hidden items-center gap-2 rounded-full bg-brand-orange py-1.5 pl-5 pr-1.5 text-sm font-bold text-brand-ink transition hover:brightness-105 xl:inline-flex">{portal[0]}<span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-ink text-brand-orange transition group-hover:rotate-45"><ArrowUpRight size={16} /></span></Link>
              : <Link href="/admissions/apply" className="group hidden items-center gap-2 rounded-full bg-brand-orange py-1.5 pl-5 pr-1.5 text-sm font-bold text-brand-ink transition hover:brightness-105 xl:inline-flex">Apply for Admission<span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-ink text-brand-orange transition group-hover:rotate-45"><ArrowUpRight size={16} /></span></Link>)}
            <button className={`relative flex h-10 w-10 items-center justify-center rounded-full transition xl:hidden ${open ? "bg-brand-orange" : "bg-white/10"}`} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)}>
              <span aria-hidden className="relative block h-3 w-[18px]">
                <span className={`absolute left-0 h-0.5 w-full rounded-full transition-all duration-300 ${open ? "top-[5px] rotate-45 bg-brand-ink" : "top-0 bg-white"}`} />
                <span className={`absolute right-0 top-[5px] h-0.5 rounded-full bg-white transition-all duration-300 ${open ? "w-0 opacity-0" : "w-2.5"}`} />
                <span className={`absolute left-0 h-0.5 w-full rounded-full transition-all duration-300 ${open ? "top-[5px] -rotate-45 bg-brand-ink" : "top-[10px] bg-white"}`} />
              </span>
            </button>
          </div>
        </div>

        <AnimatePresence>
          {open && (<>
            <button aria-label="Close menu" className="fixed inset-0 -z-10 cursor-default bg-brand-ink/40 backdrop-blur-sm xl:hidden" onClick={() => setOpen(false)} />
            <motion.nav id="mobile-nav" aria-label="Mobile" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 top-full origin-top overflow-hidden rounded-b-[2rem] border-x-0 border-b border-t-0 border-white/15 bg-brand-ink/97 px-4 pb-4 pt-2 sm:px-8 text-white shadow-[0_30px_60px_-20px_rgba(0,0,0,.7)] backdrop-blur-2xl xl:hidden">
              <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-purple/40 blur-3xl" />
              <ul className="relative">{NAV.map(([label, href], i) => (
                <motion.li key={href} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.04 }}>
                  <Link href={href} aria-current={isActive(href) ? "page" : undefined} className={`flex items-center justify-between rounded-2xl px-5 py-3.5 text-lg font-semibold transition ${isActive(href) ? "bg-white text-brand-ink" : "text-white/85 active:bg-white/10"}`}>
                    {label}<ArrowUpRight size={18} className={isActive(href) ? "text-brand-purple" : "text-white/35"} /></Link>
                </motion.li>))}</ul>
              <div className="relative mt-3 grid gap-2 border-t border-white/10 p-2 pt-4">
                {portal ? <Link href={portal[1]} className="btn-primary w-full !py-3.5">{portal[0]}<ArrowUpRight size={16} /></Link>
                  : <><Link href="/admissions/apply" className="btn-primary w-full !py-3.5">Apply for Admission<ArrowUpRight size={16} /></Link><Link href="/login" className="btn-ghost-dark w-full !py-3.5"><LogIn size={16} />Student Login</Link></>}
              </div>
            </motion.nav>
          </>)}
        </AnimatePresence>
      </div>
    </header>
  );
}
