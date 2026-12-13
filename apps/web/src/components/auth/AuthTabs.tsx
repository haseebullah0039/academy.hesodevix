import Link from "next/link";

/** Two-way switch between Student Login and Create Student Account (both live under the existing /login and /register routes). */
export function AuthTabs({ active, next }: { active: "login" | "register"; next?: string | null }) {
  const q = next ? `?next=${encodeURIComponent(next)}` : "";
  const tab = (key: "login" | "register", href: string, label: string) => (
    <Link href={`${href}${q}`} role="tab" aria-selected={active === key} className={`flex-1 rounded-full px-4 py-2.5 text-center text-sm font-semibold transition ${active === key ? "bg-brand-ink text-white shadow" : "text-brand-violet/65 hover:text-brand-purple"}`}>{label}</Link>);
  return <div role="tablist" aria-label="Student account" className="mb-8 flex gap-1 rounded-full bg-brand-violet/[.07] p-1">{tab("login", "/login", "Student Login")}{tab("register", "/register", "Create Student Account")}</div>;
}
