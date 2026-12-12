"use client";
import { useState } from "react";
import { del, patch, post, upload } from "@/lib/api";
import { Alert, Field, useSubmit } from "@/components/ui/Form";
import { Badge, PageTitle, Panel, Table, useLoad } from "@/components/dash/ui";

export default function GalleryAdmin() {
  const cats = useLoad<{ items: any[] }>("/admin/gallery/categories");
  const items = useLoad<{ items: any[] }>("/admin/gallery/items");
  const [type, setType] = useState<"IMAGE" | "VIDEO">("IMAGE");
  const [ok, setOk] = useState("");
  const reload = () => { cats.reload(); items.reload(); };

  const add = useSubmit(async (el: HTMLFormElement) => {
    const f = new FormData(el);
    const file = f.get("file") as File | null;
    if (!file?.size) f.delete("file");
    else if (file.size > 50 * 1024 * 1024) throw new Error("File is larger than the 50 MB limit");
    f.set("isPublished", f.get("isPublished") === "on" ? "true" : "false");
    await upload("/admin/gallery/items", f); el.reset(); setOk("Gallery item saved"); reload();
  });
  const addCat = useSubmit(async (el: HTMLFormElement) => { await post("/admin/gallery/categories", { name: new FormData(el).get("name") }); el.reset(); reload(); });

  return (<>
    <PageTitle title="Gallery" sub="Upload images, upload videos or add YouTube / Vimeo links. Only published items appear on the public gallery." />
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <Panel>
        <h2 className="mb-4 font-semibold">Add gallery item</h2>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); setOk(""); add.run(e.currentTarget); }}>
          {add.error && <div className="sm:col-span-2"><Alert>{add.error}</Alert></div>}{ok && <div className="sm:col-span-2"><Alert kind="ok">{ok}</Alert></div>}
          <Field label="Title *"><input name="title" required minLength={2} maxLength={120} className="input" /></Field>
          <Field label="Category *"><select name="categoryId" required className="input" defaultValue="">{<option value="" disabled>Select…</option>}{cats.data?.items.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
          <Field label="Type *"><select name="type" className="input" value={type} onChange={(e) => setType(e.target.value as any)}><option value="IMAGE">Image</option><option value="VIDEO">Video</option></select></Field>
          <Field label="Sort order"><input name="sortOrder" type="number" defaultValue={0} className="input" /></Field>
          <div className="sm:col-span-2"><Field label="Description"><textarea name="description" rows={2} maxLength={500} className="input" /></Field></div>
          <Field label={type === "IMAGE" ? "Image file * (JPG, PNG, WebP)" : "Video file (MP4 / WebM) — or use a link"}><input name="file" type="file" required={type === "IMAGE"} accept={type === "IMAGE" ? "image/png,image/jpeg,image/webp" : "video/mp4,video/webm"} className="input" /></Field>
          {type === "VIDEO" && <Field label="YouTube / Vimeo link"><input name="videoUrl" type="url" placeholder="https://youtu.be/…" className="input" /></Field>}
          <label className="flex items-center gap-2 text-sm font-medium sm:col-span-2"><input type="checkbox" name="isPublished" />Publish immediately</label>
          <div className="sm:col-span-2"><button className="btn-purple" disabled={add.pending}>{add.pending ? "Uploading…" : "Save item"}</button><p className="mt-2 text-xs text-brand-violet/50">Max 50 MB. File type is verified on the server.</p></div>
        </form>
      </Panel>
      <Panel>
        <h2 className="mb-4 font-semibold">Categories</h2>
        <form className="mb-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); addCat.run(e.currentTarget); }}><input name="name" required minLength={2} maxLength={60} className="input" placeholder="New category" aria-label="New category name" /><button className="btn-purple" disabled={addCat.pending}>Add</button></form>
        {addCat.error && <Alert>{addCat.error}</Alert>}
        <ul className="divide-y divide-brand-violet/10 text-sm">{cats.data?.items.map((c) => (
          <li key={c.id} className="flex items-center justify-between py-2.5"><span>{c.name} <span className="text-brand-violet/40">({c._count.items})</span></span>
            <span className="flex gap-3 font-semibold"><button className="text-brand-purple" onClick={async () => { const name = prompt("Rename category", c.name); if (name) { await patch(`/admin/gallery/categories/${c.id}`, { name }); reload(); } }}>Rename</button>
              <button className="text-red-600" onClick={async () => { if (confirm(`Delete ${c.name}?`)) { try { await del(`/admin/gallery/categories/${c.id}`); reload(); } catch (e: any) { alert(e.message); } } }}>Delete</button></span></li>))}</ul>
      </Panel>
    </div>

    <h2 className="mb-3 mt-8 font-semibold">All items</h2>
    <Table rows={items.data?.items} empty="No gallery items yet" cols={[
      { h: "Preview", c: (g) => g.type === "IMAGE" && g.fileKey ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={`/api/admin/gallery/items/${g.id}/file`} alt="" className="h-14 w-20 rounded-lg object-cover" /> : <span className="text-xs text-brand-violet/50">{g.type === "VIDEO" ? "Video" : "—"}</span> },
      { h: "Title", c: (g) => <div><b>{g.title}</b><div className="text-xs text-brand-violet/50">{g.category.name} · {g.type}{g.videoUrl ? " · link" : g.fileKey ? " · file" : ""}</div></div> },
      { h: "Status", c: (g) => <Badge v={g.isPublished ? "PUBLISHED" : "DRAFT"} /> },
      { h: "", c: (g) => (<div className="flex gap-3 text-sm font-semibold">
        <button className="text-brand-purple" onClick={async () => { await patch(`/admin/gallery/items/${g.id}`, { isPublished: !g.isPublished }); reload(); }}>{g.isPublished ? "Unpublish" : "Publish"}</button>
        <button className="text-brand-violet" onClick={async () => { const title = prompt("Edit title", g.title); if (title) { await patch(`/admin/gallery/items/${g.id}`, { title }); reload(); } }}>Edit</button>
        <button className="text-red-600" onClick={async () => { if (confirm("Delete this item permanently?")) { await del(`/admin/gallery/items/${g.id}`); reload(); } }}>Delete</button></div>) }]} />
  </>);
}
