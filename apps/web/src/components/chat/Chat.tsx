"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { Check, CheckCheck, Paperclip, Send } from "lucide-react";
import { get, upload } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Empty, Spinner } from "@/components/ui/Spinner";

interface Msg { id: string; body: string; senderId: string; sender: { fullName: string }; createdAt: string; readAt: string | null; attachmentName?: string | null; attachmentKey?: string | null }

export function Chat() {
  const { user } = useAuth();
  const [convs, setConvs] = useState<any[] | null>(null);
  const [active, setActive] = useState<string>("");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState(""); const [file, setFile] = useState<File | null>(null);
  const [typing, setTyping] = useState(false); const [err, setErr] = useState("");
  const sock = useRef<Socket | null>(null); const end = useRef<HTMLDivElement>(null);

  const loadConvs = useCallback(() => get("/messages/conversations").then((r) => { setConvs(r.items); setActive((a) => a || r.items[0]?.id || ""); }).catch((e) => setErr(e.message)), []);
  useEffect(() => { loadConvs(); }, [loadConvs]);

  // Authenticated socket: the server reads the httpOnly session cookie
  useEffect(() => {
    const s = io(process.env.NEXT_PUBLIC_SOCKET_URL || undefined, { withCredentials: true, transports: ["polling", "websocket"] });
    sock.current = s;
    s.on("message:new", (m: Msg & { conversationId: string }) => { setMsgs((cur) => (m.conversationId === activeRef.current && !cur.some((x) => x.id === m.id) ? [...cur, m] : cur)); loadConvs(); });
    s.on("message:read", () => setMsgs((cur) => cur.map((m) => ({ ...m, readAt: m.readAt ?? new Date().toISOString() }))));
    s.on("typing", (p: { conversationId: string }) => { if (p.conversationId === activeRef.current) { setTyping(true); setTimeout(() => setTyping(false), 1800); } });
    return () => { s.disconnect(); };
  }, [loadConvs]);

  const activeRef = useRef(active); activeRef.current = active;
  useEffect(() => { if (!active) return; get(`/messages/conversations/${active}/messages`).then((r) => setMsgs(r.items)).catch((e) => setErr(e.message)); sock.current?.emit("conversation:join", active); }, [active]);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

  async function send(e: React.FormEvent) {
    e.preventDefault(); if (!text.trim() && !file) return; setErr("");
    const f = new FormData(); f.set("body", text); if (file) f.set("file", file);
    try { await upload(`/messages/conversations/${active}/messages`, f); setText(""); setFile(null); } catch (x: any) { setErr(x.message); }
  }
  if (!convs) return <Spinner />;
  if (!convs.length) return <Empty title="No conversations yet" hint="Use Support or message your instructor to start one." />;
  const name = (c: any) => c.subject || c.participants.filter((p: any) => p.userId !== user?.id).map((p: any) => p.user.fullName).join(", ") || "Conversation";
  return (
    <div className="card grid h-[calc(100vh-190px)] min-h-[420px] overflow-hidden md:grid-cols-[280px_1fr]">
      <ul className="overflow-y-auto border-r border-brand-violet/10">{convs.map((c) => (<li key={c.id}><button onClick={() => setActive(c.id)} className={`w-full px-4 py-3.5 text-left hover:bg-brand-violet/5 ${c.id === active ? "bg-brand-purple/10" : ""}`}>
        <div className="flex items-center justify-between gap-2"><p className="truncate text-sm font-semibold">{name(c)}</p>{c.unread > 0 && <span className="rounded-full bg-brand-orange px-2 text-xs font-bold">{c.unread}</span>}</div>
        <p className="truncate text-xs text-brand-violet/55">{c.messages[0]?.body || "Attachment"}</p></button></li>))}</ul>
      <div className="flex min-h-0 flex-col">
        <div className="flex-1 space-y-3 overflow-y-auto p-5">{msgs.map((m) => { const mine = m.senderId === user?.id; return (
          <div key={m.id} className={`flex ${mine ? "justify-end" : ""}`}><div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${mine ? "bg-brand-purple text-white" : "bg-brand-violet/[0.06]"}`}>
            {!mine && <p className="mb-0.5 text-xs font-semibold opacity-60">{m.sender.fullName}</p>}{m.body && <p className="whitespace-pre-wrap break-words">{m.body}</p>}
            {m.attachmentKey && <a className="mt-1 inline-flex items-center gap-1 underline" href={`/api/messages/attachments/${m.id}`}><Paperclip size={13} />{m.attachmentName}</a>}
            <p className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${mine ? "text-white/70" : "text-brand-violet/45"}`}>{new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}{mine && (m.readAt ? <CheckCheck size={12} aria-label="Read" /> : <Check size={12} aria-label="Sent" />)}</p></div></div>); })}
          {typing && <p className="text-xs text-brand-violet/50">typing…</p>}<div ref={end} /></div>
        {err && <p className="px-5 pb-2 text-sm text-red-600">{err}</p>}
        <form onSubmit={send} className="flex items-center gap-2 border-t border-brand-violet/10 p-3">
          <label className="cursor-pointer rounded-full p-2 hover:bg-brand-violet/5" aria-label="Attach file"><Paperclip size={18} /><input type="file" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></label>
          <input className="input !rounded-full" placeholder={file ? file.name : "Write a message"} value={text} onChange={(e) => { setText(e.target.value); sock.current?.emit("typing", active); }} aria-label="Message" />
          <button className="btn-purple !rounded-full !px-4" aria-label="Send"><Send size={16} /></button></form>
      </div>
    </div>);
}
