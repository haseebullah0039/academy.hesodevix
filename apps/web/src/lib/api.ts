export class ApiError extends Error {
  constructor(public status: number, message: string, public details?: Record<string, string[]>) { super(message); }
}

async function raw(path: string, init: RequestInit & { retry?: boolean } = {}): Promise<Response> {
  const isForm = typeof FormData !== "undefined" && init.body instanceof FormData;
  const res = await fetch(`/api${path}`, {
    credentials: "include", ...init,
    headers: { ...(init.body && !isForm ? { "Content-Type": "application/json" } : {}), ...(init.headers ?? {}) },
  });
  // One transparent refresh attempt when the 15-minute access token has expired
  if (res.status === 401 && init.retry !== false && !path.startsWith("/auth/")) {
    const r = await fetch("/api/auth/refresh", { method: "POST", credentials: "include" });
    if (r.ok) return raw(path, { ...init, retry: false });
  }
  return res;
}

export async function api<T = any>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, ...rest } = init;
  const res = await raw(path, { ...rest, ...(json !== undefined ? { body: JSON.stringify(json), method: rest.method ?? "POST" } : {}) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error ?? "Something went wrong", data.details);
  return data as T;
}
export const get = <T = any>(p: string) => api<T>(p);
export const post = <T = any>(p: string, json?: unknown) => api<T>(p, { json: json ?? {}, method: "POST" });
export const patch = <T = any>(p: string, json: unknown) => api<T>(p, { json, method: "PATCH" });
export const put = <T = any>(p: string, json: unknown) => api<T>(p, { json, method: "PUT" });
export const del = <T = any>(p: string) => api<T>(p, { method: "DELETE" });
export const upload = <T = any>(p: string, form: FormData) => api<T>(p, { body: form, method: "POST" });

/** Server-side fetch for public pages (Server Components). Returns null on failure so pages degrade gracefully. */
export async function serverGet<T = any>(path: string): Promise<T | null> {
  const base = process.env.API_URL || "http://localhost:4000";
  try {
    const r = await fetch(`${base}/api${path}`, { next: { revalidate: 60 } });
    return r.ok ? ((await r.json()) as T) : null;
  } catch { return null; }
}

export const formatPrice = (cents: number, currency = "PKR", free = false) =>
  free || cents === 0 ? "Free" : `${currency} ${(cents / 100).toLocaleString("en-PK")}`;
