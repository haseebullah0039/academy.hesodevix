import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, MonitorPlay, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/Logo";

const POINTS = [[MonitorPlay, "Live classes & lectures"], [BadgeCheck, "Verifiable certificates"], [ShieldCheck, "Private & secure"]] as const;

/** Dark aurora page with one floating split card: brand side + form side. Shared by login, register and password pages. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-brand-ink px-4 py-10">
      <div aria-hidden className="absolute -left-40 top-0 -z-10 h-[34rem] w-[34rem] rounded-full bg-brand-purple/45 blur-[130px]" />
      <div aria-hidden className="absolute -bottom-40 right-0 -z-10 h-[30rem] w-[30rem] rounded-full bg-brand-orange/25 blur-[130px]" />
      <div aria-hidden className="absolute inset-0 -z-10 opacity-[.08] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px]" />
      <div className="w-full max-w-4xl">
        <div className="grid overflow-hidden rounded-[2rem] border border-white/15 bg-white shadow-[0_40px_120px_-30px_rgba(0,0,0,.8)] md:grid-cols-[.85fr_1.15fr]">
          <aside className="relative isolate hidden flex-col justify-between overflow-hidden bg-brand-ink p-9 text-white md:flex">
            <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(70%_50%_at_100%_100%,rgba(125,64,216,.55),transparent_70%),radial-gradient(60%_40%_at_0%_100%,rgba(250,176,20,.18),transparent_70%)]" />
            <Image src="/images/classroom.webp" alt="" fill sizes="400px" className="-z-10 object-cover opacity-10" />
            <Logo light />
            <div>
              <h2 className="display text-3xl leading-[1.1]">Your digital skills journey <em className="font-normal text-brand-orange">starts here.</em></h2>
              <ul className="mt-7 space-y-3.5 text-sm">{POINTS.map(([I, t]) => <li key={t} className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15"><I size={17} /></span>{t}</li>)}</ul>
            </div>
            <p className="text-xs text-white/55">Chakdara, Lower Dir · Online across Pakistan</p>
          </aside>
          <main className="p-6 sm:p-10">
            <div className="mb-6 md:hidden"><Logo /></div>
            {children}
          </main>
        </div>
        <p className="mt-6 text-center text-sm text-white/60"><Link href="/" className="inline-flex items-center gap-1.5 hover:text-white"><ArrowLeft size={14} />Back to website</Link></p>
      </div>
    </div>
  );
}
