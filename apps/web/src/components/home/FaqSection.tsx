"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Mail, Plus } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { WhatsAppIcon } from "@/components/WhatsApp";
import { BRAND, whatsappUrl } from "@/lib/brand";

type Item = { question: string; answer: string };

/** Home FAQ — dark panel, numbered accordion, FAQPage structured data. */
export function FaqSection({ items }: { items: Item[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) };
  return (
    <section aria-labelledby="faq-heading" className="section container-x">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\u003c") }} />
      <div className="relative isolate overflow-hidden rounded-[2.25rem] bg-brand-ink p-6 text-white sm:p-10 lg:p-14">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_0%_0%,rgba(125,64,216,.45),transparent_50%),radial-gradient(circle_at_100%_100%,rgba(250,176,20,.16),transparent_45%)]" />
        <div aria-hidden className="absolute inset-0 -z-10 opacity-[.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px]" />
        <div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr] lg:gap-16">
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow !text-brand-orange">FAQ</p>
            <h2 id="faq-heading" className="display mt-4 text-3xl leading-[1.08] sm:text-5xl">Questions, <em className="font-normal text-brand-orange">answered.</em></h2>
            <p className="mt-5 leading-relaxed text-white/70">Everything students ask before joining HesoDevix Academy — admissions, online and in-person classes in Chakdara, payments and certificates.</p>
            <div className="mt-8 rounded-2xl border border-white/10 bg-white/[.05] p-5">
              <p className="font-semibold">Still have a question?</p>
              <p className="mt-1 text-sm text-white/60">Our team replies personally.</p>
              <a href={whatsappUrl("Assalam o Alaikum! I have a question about HesoDevix Academy.")} target="_blank" rel="noopener noreferrer" className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] py-3.5 font-bold text-white transition hover:brightness-105"><WhatsAppIcon size={18} />WhatsApp {BRAND.whatsappDisplay}</a>
              <a href={`mailto:${BRAND.email}`} className="mt-4 inline-flex items-center gap-2 text-sm text-brand-orange"><Mail size={15} />{BRAND.email}</a>
              <Link href="/contact" className="btn-primary mt-5 flex w-full justify-center">Contact us <ArrowRight size={16} /></Link>
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <div className="space-y-3">
              {items.map((f, i) => {
                const on = open === i;
                return (
                  <div key={f.question} className={`rounded-2xl border transition-colors ${on ? "border-brand-orange/50 bg-white/[.08]" : "border-white/10 bg-white/[.04] hover:border-white/25"}`}>
                    <button className="flex w-full items-center gap-4 px-5 py-5 text-left sm:px-6" aria-expanded={on} onClick={() => setOpen(on ? null : i)}>
                      <span className="font-display w-8 shrink-0 text-lg text-white/30">{String(i + 1).padStart(2, "0")}</span>
                      <span className="flex-1 text-base font-semibold sm:text-lg">{f.question}</span>
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${on ? "rotate-45 bg-brand-orange text-brand-ink" : "bg-white/10"}`}><Plus size={16} /></span>
                    </button>
                    <AnimatePresence initial={false}>
                      {on && (<motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                        <p className="pb-6 pl-[4.25rem] pr-6 leading-relaxed text-white/70 sm:pl-[4.5rem]">{f.answer}</p></motion.div>)}
                    </AnimatePresence>
                  </div>);
              })}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
