import Link from "next/link";
import { ArrowUpRight, Github, Linkedin, Mail, MapPin } from "lucide-react";
import { Logo } from "./Logo";
import { HOSTING } from "@/lib/hosting";
import { HostingStrip } from "@/components/HostingPromo";
import { WhatsAppIcon } from "./WhatsApp";
import { BRAND, whatsappUrl } from "@/lib/brand";

const COLS = [
  ["Academy", [["About", "/about"], ["Courses", "/courses"], ["Instructors", "/instructor"], ["Contact", "/contact"]]],
  ["Learning", [["Admissions", "/admissions"], ["Online learning", "/online-learning"], ["Physical classes", "/physical-classes"], ["FAQ", "/faq"]]],
  ["Students", [["Student login", "/login"], ["Verify a certificate", "/verify"], ["Privacy policy", "/privacy"], ["Terms & conditions", "/terms"]]],
] as const;

export function SiteFooter() {
  return (
    <footer className="bg-brand-ink text-white">
      <HostingStrip />
      <div className="container-x grid gap-12 py-16 lg:grid-cols-[1.5fr_repeat(3,1fr)]">
        <div>
          <Logo light />
          <p className="mt-6 max-w-sm leading-relaxed text-white/60">Practical digital skills, taught online and in the classroom. An initiative of <a className="text-white underline decoration-brand-orange underline-offset-4" href={BRAND.companyUrl} target="_blank" rel="noopener noreferrer">HesoDevix Studio</a>.</p>
          <ul className="mt-6 space-y-3 text-sm text-white/70">
            <li className="flex items-center gap-3"><span className="text-[#25D366]"><WhatsAppIcon size={16} /></span><a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="font-semibold text-white hover:text-brand-orange">WhatsApp: {BRAND.whatsappDisplay}</a></li>
            <li className="flex items-center gap-3"><Mail size={16} className="text-brand-orange" /><a href={`mailto:${BRAND.email}`} className="hover:text-white">{BRAND.email}</a></li>
            <li className="flex items-center gap-3"><Github size={16} className="text-brand-orange" /><a href={BRAND.founderGithub} target="_blank" rel="noopener noreferrer" className="hover:text-white">github.com/haseebullah0039</a></li>
            {BRAND.founderLinkedIn && <li className="flex items-center gap-3"><Linkedin size={16} className="text-brand-orange" /><a href={BRAND.founderLinkedIn} target="_blank" rel="noopener noreferrer" className="hover:text-white">Haseebullah on LinkedIn</a></li>}
            <li className="flex items-center gap-3"><MapPin size={16} className="text-brand-orange" />{BRAND.location}</li>
          </ul>
          <Link href="/admissions/apply" className="btn-primary mt-8">Apply for Admission <ArrowUpRight size={16} /></Link>
        </div>
        {COLS.map(([t, links]) => (
          <nav key={t} aria-label={t}><h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-orange">{t}</h3>
            <ul className="mt-5 space-y-3">{links.map(([l, h]) => (<li key={h}><Link href={h} className="text-sm text-white/65 transition hover:text-white">{l}</Link></li>))}</ul></nav>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-6 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} HesoDevix Academy. All rights reserved.</p>
          {HOSTING.enabled && <p>Recommended hosting: <Link className="underline hover:text-white" href="/hosting">Hostinger</Link></p>}
          <p>Founder &amp; Lead Instructor: <a className="underline hover:text-white" href={BRAND.founderUrl} target="_blank" rel="noopener noreferrer">Haseebullah</a></p>
        </div>
      </div>
    </footer>
  );
}
