import { SiteHeader } from "@/components/SiteHeader";
import { WhatsAppFloat } from "@/components/WhatsApp";
import { SiteFooter } from "@/components/SiteFooter";
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (<><a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Skip to content</a>
    <SiteHeader /><main id="main">{children}</main><SiteFooter /><WhatsAppFloat /></>);
}
