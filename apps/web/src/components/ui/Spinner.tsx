export function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="flex items-center justify-center gap-3 py-16 text-brand-violet/60">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-purple/25 border-t-brand-purple" />
      <span className="text-sm">{label}…</span>
    </div>
  );
}
export function Empty({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-brand-violet/20 bg-brand-violet/[0.02] px-6 py-14 text-center">
      <p className="font-semibold">{title}</p>{hint && <p className="mt-1 text-sm text-brand-violet/60">{hint}</p>}
    </div>
  );
}
export function Skeleton({ className = "h-24" }: { className?: string }) {
  return <div className={`animate-pulse rounded-2xl bg-brand-violet/[0.07] ${className}`} />;
}
