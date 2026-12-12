"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { post } from "@/lib/api";

function Verify() {
  const token = useSearchParams().get("token");
  const [state, setState] = useState<"loading" | "ok" | "fail">("loading");
  useEffect(() => { if (!token) return setState("fail"); post("/auth/verify-email", { token }).then(() => setState("ok")).catch(() => setState("fail")); }, [token]);
  return (<div className="space-y-4"><h1 className="text-3xl font-bold">{state === "loading" ? "Verifying…" : state === "ok" ? "Email verified" : "Link invalid or expired"}</h1>
    {state === "ok" && <Link href="/login" className="btn-purple">Log in</Link>}
    {state === "fail" && <p className="text-brand-violet/70">Request a new verification email by trying to <Link className="text-brand-purple underline" href="/login">log in</Link>, or contact contact@hesodevixstudio.com.</p>}</div>);
}
export default function Page() { return <Suspense><Verify /></Suspense>; }
