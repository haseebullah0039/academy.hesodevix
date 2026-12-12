import type { Metadata, Viewport } from "next";
import { Fraunces, Outfit } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";
import { SITE_URL } from "@/lib/brand";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap", axes: ["opsz"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "HesoDevix Academy — Practical Digital Skills, Online & In Person", template: "%s | HesoDevix Academy" },
  description: "HesoDevix Academy, by HesoDevix Studio, teaches web development, design, video editing, digital marketing and more — online and in physical classes, led by Haseebullah.",
  applicationName: "HesoDevix Academy",
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "HesoDevix Academy", url: SITE_URL, title: "HesoDevix Academy", description: "Practical digital skills academy by HesoDevix Studio.", images: ["/images/hero-students.webp"] },
  twitter: { card: "summary_large_image", title: "HesoDevix Academy" },
  icons: { icon: "/brand/logo-icon.png", apple: "/brand/logo-icon.png" },
  robots: { index: true, follow: true },
};
export const viewport: Viewport = { themeColor: "#17102b", width: "device-width", initialScale: 1 };

const orgJsonLd = {
  "@context": "https://schema.org", "@type": "EducationalOrganization", name: "HesoDevix Academy", url: SITE_URL,
  logo: `${SITE_URL}/brand/logo-icon.png`, parentOrganization: { "@type": "Organization", name: "HesoDevix Studio", url: "https://hesodevixstudio.com" },
  founder: { "@type": "Person", name: "Haseebullah", url: "https://haseebullah.pro", sameAs: ["https://github.com/haseebullah0039"] }, email: "contact@hesodevixstudio.com", telephone: "+923420401494",
  contactPoint: { "@type": "ContactPoint", telephone: "+923420401494", contactType: "admissions", availableLanguage: ["English", "Urdu", "Pashto"], url: "https://wa.me/923420401494" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${fraunces.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
