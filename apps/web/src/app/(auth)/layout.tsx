import Link from "next/link";
import { Logo } from "@/components/Logo";
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-brand-violet p-12 text-white lg:flex">
        <div aria-hidden className="absolute -left-20 top-20 h-80 w-80 rounded-full bg-brand-purple/40 blur-[110px]" />
        <div aria-hidden className="absolute -right-10 bottom-10 h-72 w-72 rounded-full bg-brand-orange/25 blur-[110px]" />
        <Logo light />
        <div className="relative"><h2 className="text-4xl font-bold leading-tight">Your digital skills journey starts here.</h2>
          <p className="mt-4 max-w-md text-white/70">Join HesoDevix Academy to learn online or in person with founder and lead instructor Haseebullah.</p></div>
        <p className="relative text-xs text-white/45">© HesoDevix Academy · HesoDevix Studio</p>
      </div>
      <div className="flex flex-col justify-center px-6 py-12 sm:px-14">
        <div className="mx-auto w-full max-w-md"><div className="mb-8 lg:hidden"><Logo /></div>{children}
          <p className="mt-8 text-center text-xs text-brand-violet/50"><Link href="/" className="underline">← Back to website</Link></p></div>
      </div>
    </div>
  );
}
