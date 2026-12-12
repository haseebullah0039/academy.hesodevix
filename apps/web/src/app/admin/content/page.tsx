"use client";
import { del, patch, post, put } from "@/lib/api";
import { AutoForm } from "@/components/admin/AutoForm";
import { Panel, PageTitle, useLoad } from "@/components/dash/ui";

function Section({ title, path, fields, show }: { title: string; path: string; fields: any[]; show: (x: any) => React.ReactNode }) {
  const { data, reload } = useLoad(path);
  return (<Panel><h2 className="mb-4 font-semibold">{title}</h2><AutoForm cta="Add" onDone={reload} submit={(v) => post(path, v)} fields={fields} />
    <ul className="mt-5 divide-y divide-brand-violet/10 text-sm">{data?.items.map((x: any) => (<li key={x.id} className="flex items-start justify-between gap-3 py-3"><div className="min-w-0">{show(x)}</div>
      <div className="flex shrink-0 gap-3 font-semibold">{"isPublished" in x && <button className="text-brand-purple" onClick={async () => { await patch(`${path}/${x.id}`, { isPublished: !x.isPublished }); reload(); }}>{x.isPublished ? "Unpublish" : "Publish"}</button>}
        {"isActive" in x && <button className="text-brand-purple" onClick={async () => { await patch(`${path}/${x.id}`, { isActive: !x.isActive }); reload(); }}>{x.isActive ? "Hide" : "Show"}</button>}
        <button className="text-red-600" onClick={async () => { await del(`${path}/${x.id}`); reload(); }}>Delete</button></div></li>))}</ul></Panel>);
}
export default function Content() {
  return (<><PageTitle title="Website content" sub="Everything here is stored in the database and served live to the public site." />
    <div className="grid gap-6 xl:grid-cols-2">
      <Section title="FAQs" path="/admin/faqs" show={(x) => <><p className="font-semibold">{x.question}</p><p className="text-brand-violet/60">{x.answer}</p></>} fields={[{ name: "question", label: "Question", required: true }, { name: "answer", label: "Answer", type: "textarea", required: true }, { name: "sortOrder", label: "Order", type: "number", def: 0 }]} />
      <Section title="Testimonials" path="/admin/testimonials" show={(x) => <><p className="font-semibold">{x.name} {x.isVerified ? "✓ verified" : "(unverified — not shown)"}</p><p className="text-brand-violet/60">“{x.quote}”</p></>}
        fields={[{ name: "name", label: "Student name", required: true }, { name: "role", label: "Role / course" }, { name: "quote", label: "Genuine review text", type: "textarea", required: true }, { name: "isVerified", label: "I confirm this is a genuine review", type: "checkbox" }]} />
      <Section title="Homepage banners" path="/admin/banners" show={(x) => <><p className="font-semibold">{x.title}</p><p className="text-brand-violet/60">{x.subtitle}</p></>} fields={[{ name: "title", label: "Title", required: true }, { name: "subtitle", label: "Subtitle" }, { name: "imageUrl", label: "Image URL" }, { name: "ctaLabel", label: "Button label" }, { name: "ctaHref", label: "Button link" }]} />
      <Panel><h2 className="mb-4 font-semibold">Page SEO</h2><AutoForm cta="Save SEO" submit={(v) => put("/admin/seo", v)} fields={[{ name: "path", label: "Page path (e.g. /courses)", required: true }, { name: "title", label: "Meta title (≤70)", required: true }, { name: "description", label: "Meta description (≤170)", type: "textarea", required: true }, { name: "ogImage", label: "Open Graph image URL" }]} /></Panel>
    </div></>);
}
