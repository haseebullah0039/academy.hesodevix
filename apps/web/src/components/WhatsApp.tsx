import { whatsappUrl } from "@/lib/brand";

export function WhatsAppIcon({ size = 20, filled = false }: { size?: number; filled?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {filled && <path fill="#fff" d="M12.05 1.6C6.3 1.6 1.6 6.2 1.6 11.9c0 1.9.5 3.6 1.4 5.2L1.9 21.9l4.9-1.3c1.5.8 3.2 1.3 5.2 1.3 5.7 0 10.4-4.6 10.4-10.3 0-5.7-4.7-10-10.35-10z" />}
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.05 0C5.5 0 .17 5.33.17 11.88c0 2.09.55 4.13 1.59 5.93L0 24l6.35-1.66a11.87 11.87 0 0 0 5.7 1.45h.01c6.55 0 11.88-5.33 11.88-11.88 0-3.17-1.23-6.15-3.42-8.43zM12.06 21.8h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.77.99 1-3.67-.24-.38a9.86 9.86 0 0 1-1.51-5.27c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.98 2.9a9.82 9.82 0 0 1 2.9 7c0 5.46-4.44 9.91-9.85 9.91zm5.42-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z" />
    </svg>
  );
}

/** Floating chat button on every public page: green circle with white icon; label appears on hover/focus. */
export function WhatsAppFloat() {
  return (
    <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp"
      className="group fixed bottom-5 right-5 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-[#25D366] text-white shadow-[0_14px_30px_rgba(37,211,102,0.26)] transition-all duration-300 hover:scale-110 hover:shadow-[0_18px_36px_rgba(37,211,102,0.34)] focus-visible:scale-110 focus-visible:outline-none sm:bottom-7 sm:right-7">
      <span className="pointer-events-none absolute right-[calc(100%+12px)] top-1/2 -translate-y-1/2 translate-x-2 whitespace-nowrap rounded-xl border border-white/10 bg-brand-ink/95 px-3 py-2 text-[12px] font-medium text-white opacity-0 shadow-[0_12px_30px_rgba(8,4,16,0.25)] backdrop-blur-xl transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100">Chat on WhatsApp</span>
      <span aria-hidden className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.22),transparent_58%)]" />
      <span className="relative z-10"><WhatsAppIcon size={26} /></span>
    </a>
  );
}
