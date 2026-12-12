import type { Metadata } from "next";
import { Mail, MapPin } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { ContactForm } from "@/components/ContactForm";
import { WhatsAppIcon } from "@/components/WhatsApp";
import { BRAND, whatsappUrl } from "@/lib/brand";
export const metadata: Metadata = { title: "Contact", description: "Contact HesoDevix Academy for admissions, batches and support.", alternates: { canonical: "/contact" } };
export default function Contact() {
  return (<><PageHero eyebrow="Contact" title="Talk to the academy." />
    <div className="container-x grid gap-12 py-14 lg:grid-cols-[1fr_1.2fr]">
      <div className="space-y-6"><div className="rounded-2xl bg-brand-ink p-6 text-white"><p className="eyebrow !text-brand-orange">Fastest way to reach us</p><p className="display mt-3 text-2xl">Message us on WhatsApp</p><p className="mt-2 text-white/70">Admissions, batch timings and fees — WhatsApp is our main contact channel.</p><a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 font-bold text-white transition hover:brightness-105"><WhatsAppIcon size={20} />{BRAND.whatsappDisplay}</a></div><div className="flex gap-4"><Mail className="text-brand-purple" /><div><p className="font-semibold">Email</p><a className="text-brand-purple underline" href={`mailto:${BRAND.email}`}>{BRAND.email}</a></div></div>
        <div className="flex gap-4"><MapPin className="text-brand-purple" /><div><p className="font-semibold">Location</p><p className="text-brand-violet/70">{BRAND.location}</p></div></div></div>
      <ContactForm /></div></>);
}
