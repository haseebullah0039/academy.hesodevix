"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ComponentType, type ReactNode } from "react";
import { Bell, LogOut, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Logo } from "@/components/Logo";
import { Spinner } from "@/components/ui/Spinner";
import { useAuth, type Role } from "@/lib/auth";
import { get } from "@/lib/api";
import { AccountStatus } from "@/components/dash/AccountStatus";

export interface NavItem { href: string; label: string; icon: ComponentType<{ size?: number }>; exact?: boolean }

/**
 * Client-side guard is UX only: it redirects people who are not allowed to see a section.
 * The API enforces the real authorisation on every request.
 */
export function Shell({ nav, roles, title, children }: { nav: NavItem[]; roles: Role[]; title: string; children: ReactNode }) {
  const { user, loading, logout } = useAuth();
  const path = usePathname(); const router = useRouter();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => { if (!loading && !user) router.replace(`/login?next=${encodeURIComponent(path)}`); }, [loading, user, router, path]);
  useEffect(() => { setOpen(false); }, [path]);
  const blocked = user?.role === "STUDENT" && user.student?.approvalStatus && user.student.approvalStatus !== "APPROVED";
  useEffect(() => { if (user && !blocked) get("/me/notifications").then((r) => setUnread(r.items.filter((n: any) => !n.readAt).length)).catch(() => {}); }, [user, path, blocked]);

  if (loading || !user) return <div className="min-h-screen"><Spinner label="Loading your workspace" /></div>;
  if (blocked) return <AccountStatus status={user.student!.approvalStatus as "PENDING" | "REJECTED"} reason={user.student!.rejectionReason} />;
  if (!roles.includes(user.role)) return (<div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center"><h1 className="text-2xl font-bold">You don&apos;t have access to this area</h1><Link className="btn-purple" href="/">Back to website</Link></div>);

  const side = (
    <nav className="flex h-full flex-col" aria-label={title}>
      <div className="p-5"><Logo light /></div>
      <ul className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {nav.map((n) => { const active = n.exact ? path === n.href : path.startsWith(n.href);
          return (<li key={n.href}><Link href={n.href} className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${active ? "bg-brand-orange text-brand-violet" : "text-white/70 hover:bg-white/10 hover:text-white"}`}><n.icon size={18} />{n.label}</Link></li>); })}
      </ul>
      <div className="border-t border-white/10 p-4"><p className="truncate text-sm font-semibold text-white">{user.fullName}</p>
        <p className="truncate text-xs text-white/50">{user.student?.studentCode ?? user.role.replace("_", " ")}</p>
        <button onClick={logout} className="mt-3 flex items-center gap-2 text-sm text-white/70 hover:text-white"><LogOut size={16} />Log out</button></div>
    </nav>
  );
  return (
    <div className="min-h-screen bg-[#f6f4fb] lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="sticky top-0 hidden h-screen bg-brand-violet lg:block">{side}</aside>
      <AnimatePresence>{open && (<motion.div className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <button aria-label="Close menu" className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
        <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} className="absolute inset-y-0 left-0 w-64 bg-brand-violet">{side}</motion.aside></motion.div>)}</AnimatePresence>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-brand-violet/10 bg-white/90 px-5 backdrop-blur lg:px-8">
          <button className="lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}>{open ? <X /> : <Menu />}</button>
          <p className="hidden font-semibold lg:block">{title}</p>
          <Link href={user.role === "STUDENT" ? "/dashboard/notifications" : "/admin/notifications"} className="relative rounded-full p-2 hover:bg-brand-violet/5" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}>
            <Bell size={20} />{unread > 0 && <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-orange px-1 text-[10px] font-bold text-brand-violet">{unread}</span>}</Link>
        </header>
        <main className="p-5 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
