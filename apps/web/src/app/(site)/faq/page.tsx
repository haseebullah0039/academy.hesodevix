import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { Faqs } from "@/components/Faqs";
import { serverGet } from "@/lib/api";
import { DEFAULT_FAQS } from "@/lib/content";
export const metadata: Metadata = { title: "FAQ", description: "Answers to common questions about HesoDevix Academy.", alternates: { canonical: "/faq" } };
export default async function Faq() {
  const d = await serverGet<{ items: { question: string; answer: string }[] }>("/public/faqs");
  const items = d?.items?.length ? d.items : DEFAULT_FAQS;
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) };
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} /><PageHero eyebrow="FAQ" title="Frequently asked questions." />
    <div className="container-x max-w-3xl py-14"><Faqs items={items} /></div></>);
}
