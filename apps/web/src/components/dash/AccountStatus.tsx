"use client";
import { Clock, ShieldX } from "lucide-react";
import { Logo } from "@/components/Logo";
import { useAuth } from "@/lib/auth";

/** Shown instead of the Student Portal until an administrator approves the registration. (The API also blocks every LMS request.) */
export function AccountStatus({ status, reason }: { status: "PENDING" | "REJECTED"; reason?: string | null }) {
  const { user, logout } = useAuth(); const pending = status === "PENDING";
  return (
    <div className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-brand-ink p-6 text-white">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_80%_0%,rgba(125,64,216,.5),transparent_55%),radial-gradient(circle_at_0%_100%,rgba(250,176,20,.16),transparent_45%)]" />
      <div className="w-full max-w-lg text-center">
        <div className="mb-8 flex justify-center"><Logo light /></div>
        <div className="rounded-[2rem] border border-white/15 bg-white/[.07] p-8 backdrop-blur sm:p-10">
          <span className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${pending ? "bg-brand-orange text-brand-ink" : "bg-red-500/90 text-white"}`}>{pending ? <Clock size={30} /> : <ShieldX size={30} />}</span>
          <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-brand-orange">{pending ? "Registration submitted" : "Registration not approved"}</p>
          <h1 className="display mt-2 text-3xl">{pending ? "Verification pending" : "Account not approved"}</h1>
          <p className="mt-4 leading-relaxed text-white/75">
            {pending ? "Your student account has been successfully created. The administration is reviewing your information. Once your account is approved, you will receive access to the Student Portal."
              : "Your registration could not be approved by the administration, so Student Portal access is not available."}
          </p>
          {!pending && reason && <p className="mt-4 rounded-2xl bg-white/10 p-4 text-sm text-white/85"><b>Reason:</b> {reason}</p>}
          {!pending && <p className="mt-4 text-sm text-white/60">Please contact the academy on WhatsApp 0342 0401494 or contact@hesodevixstudio.com.</p>}
          {user && <p className="mt-5 text-sm text-white/50">Signed in as {user.email}</p>}
          <button onClick={logout} className="btn-ghost-dark mt-6 w-full">Log out</button>
        </div>
      </div>
    </div>
  );
}
