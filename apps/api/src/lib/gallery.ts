/** Accepts only YouTube / Vimeo links and converts them to a safe embed URL (+ thumbnail for YouTube). */
export function parseVideoUrl(raw: string): { embedUrl: string; thumb: string | null } | null {
  let u: URL;
  try { u = new URL(raw.trim()); } catch { return null; }
  if (u.protocol !== "https:") return null;
  const host = u.hostname.replace(/^www\./, "");
  let id: string | null = null;
  if (host === "youtu.be") id = u.pathname.slice(1);
  else if (host === "youtube.com" || host === "m.youtube.com") id = u.pathname === "/watch" ? u.searchParams.get("v") : (u.pathname.match(/^\/(?:embed|shorts)\/([\w-]{11})/)?.[1] ?? null);
  if (id && /^[\w-]{11}$/.test(id)) return { embedUrl: `https://www.youtube-nocookie.com/embed/${id}`, thumb: `https://img.youtube.com/vi/${id}/hqdefault.jpg` };
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const v = u.pathname.match(/(\d{6,12})/)?.[1];
    if (v) return { embedUrl: `https://player.vimeo.com/video/${v}`, thumb: null };
  }
  return null;
}

export const slugify = (s: string) => s.toLowerCase().trim().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
