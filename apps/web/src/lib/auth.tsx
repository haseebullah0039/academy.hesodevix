"use client";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { get, post } from "./api";

export type Role = "SUPER_ADMIN" | "ADMIN" | "INSTRUCTOR" | "STUDENT";
export interface Me { id: string; fullName: string; email: string; role: Role; avatarUrl?: string | null; student?: { studentCode: string; approvalStatus?: "PENDING" | "APPROVED" | "REJECTED"; rejectionReason?: string | null } | null }
interface Ctx { user: Me | null; loading: boolean; refresh: () => Promise<void>; logout: () => Promise<void> }
const AuthCtx = createContext<Ctx>({ user: null, loading: true, refresh: async () => {}, logout: async () => {} });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const refresh = useCallback(async () => {
    try { setUser((await get<{ user: Me }>("/auth/me")).user); } catch { setUser(null); } finally { setLoading(false); }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);
  const logout = useCallback(async () => { await post("/auth/logout").catch(() => {}); setUser(null); window.location.href = "/"; }, []);
  return <AuthCtx.Provider value={{ user, loading, refresh, logout }}>{children}</AuthCtx.Provider>;
}
export const useAuth = () => useContext(AuthCtx);
export const isStaffRole = (r?: Role) => r === "SUPER_ADMIN" || r === "ADMIN";
export const homeFor = (r?: Role) => (r === "STUDENT" ? "/dashboard" : r ? "/admin" : "/login");
