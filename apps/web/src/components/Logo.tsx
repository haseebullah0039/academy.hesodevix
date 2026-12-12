import Image from "next/image";
import Link from "next/link";

export function Logo({ light = false, href = "/" }: { light?: boolean; href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-3" aria-label="HesoDevix Academy home">
      <Image src="/brand/logo-icon.png" alt="" width={40} height={40} className="h-10 w-10 rounded-lg" priority />
      <span className="leading-tight">
        <span className={`block text-lg font-bold tracking-tight ${light ? "text-white" : "text-brand-violet"}`}>HesoDevix Academy</span>
        <span className={`block text-[10px] font-medium uppercase tracking-[0.18em] ${light ? "text-brand-soft" : "text-brand-purple"}`}>by HesoDevix Studio</span>
      </span>
    </Link>
  );
}
