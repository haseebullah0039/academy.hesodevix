"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, CameraOff, Loader2, Search, ShieldCheck, X } from "lucide-react";

/** Pulls a certificate ID out of a scanned QR (full /verify/<ID> URL or a bare ID). Only same-site verify links are followed. */
function extractCode(text: string): string | null {
  const t = text.trim();
  try {
    const u = new URL(t);
    if (u.origin !== window.location.origin && !/(^|\.)hesodevixstudio\.com$/.test(u.hostname)) return null;
    const m = u.pathname.match(/^\/verify\/([A-Za-z0-9-]{6,40})\/?$/);
    return m ? m[1].toUpperCase() : null;
  } catch { return /^[A-Za-z0-9-]{6,40}$/.test(t) ? t.toUpperCase() : null; }
}

export function VerifyForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [scanning, setScanning] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const raf = useRef(0);

  const stop = useCallback(() => { cancelAnimationFrame(raf.current); stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; setScanning(false); }, []);
  useEffect(() => stop, [stop]);

  const go = (c: string) => { stop(); router.push(`/verify/${encodeURIComponent(c)}`); };

  async function start() {
    setMsg(null);
    if (!navigator.mediaDevices?.getUserMedia) return setMsg("Camera scanning is not supported in this browser. Please type the certificate ID instead.");
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
    } catch { return setMsg("Camera access was blocked. Allow camera permission, or type the certificate ID instead."); }
    setScanning(true);
    await new Promise((r) => setTimeout(r, 50));
    const v = video.current; if (!v || !stream.current) return;
    v.srcObject = stream.current; await v.play().catch(() => {});
    const Detector = (window as any).BarcodeDetector;
    const detector = Detector ? new Detector({ formats: ["qr_code"] }) : null;
    const jsQR = detector ? null : (await import("jsqr")).default;
    const canvas = document.createElement("canvas"); const ctx = canvas.getContext("2d", { willReadFrequently: true });
    let busy = false;
    const tick = async () => {
      if (!stream.current) return;
      if (!busy && v.readyState >= 2) {
        busy = true;
        try {
          let text: string | null = null;
          if (detector) text = (await detector.detect(v))[0]?.rawValue ?? null;
          else if (ctx && jsQR) { canvas.width = v.videoWidth; canvas.height = v.videoHeight; ctx.drawImage(v, 0, 0); text = jsQR(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height)?.data ?? null; }
          if (text) { const c = extractCode(text); if (c) return go(c); setMsg("That QR code is not a HesoDevix Academy certificate."); }
        } catch { /* keep scanning */ }
        busy = false;
      }
      raf.current = requestAnimationFrame(tick);
    };
    tick();
  }

  return (
    <div className="mx-auto w-full max-w-xl">
      <form className="flex flex-col gap-3 sm:flex-row" onSubmit={(e) => { e.preventDefault(); const c = extractCode(code) ?? code.trim().toUpperCase(); if (c) go(c); }}>
        <div className="relative flex-1">
          <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-brand-violet/40" />
          <input className="input !pl-11 font-mono tracking-wide" placeholder="HDA-XXXX-XXXX-XXXX-XXXX" value={code} onChange={(e) => setCode(e.target.value)} aria-label="Certificate ID" autoComplete="off" spellCheck={false} />
        </div>
        <button className="btn-primary !px-8" type="submit"><ShieldCheck size={16} />Verify</button>
      </form>
      <div className="my-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-brand-violet/40"><span className="h-px flex-1 bg-brand-violet/10" />or<span className="h-px flex-1 bg-brand-violet/10" /></div>
      {!scanning ? (
        <button type="button" onClick={start} className="btn-ghost w-full"><Camera size={18} />Scan certificate QR code</button>
      ) : (
        <div className="relative overflow-hidden rounded-3xl bg-brand-ink">
          <video ref={video} playsInline muted className="aspect-square w-full object-cover" />
          <div aria-hidden className="pointer-events-none absolute inset-8 rounded-3xl border-2 border-brand-orange/80" />
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/70 to-transparent p-4 text-sm text-white">
            <span className="flex items-center gap-2"><Loader2 size={16} className="animate-spin" />Point the camera at the QR code</span>
            <button type="button" onClick={stop} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15" aria-label="Stop scanning"><X size={18} /></button>
          </div>
        </div>
      )}
      {msg && <p role="alert" className="mt-4 flex items-start gap-2 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900"><CameraOff size={16} className="mt-0.5 shrink-0" />{msg}</p>}
    </div>
  );
}
