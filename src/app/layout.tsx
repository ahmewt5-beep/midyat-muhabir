import type { Metadata } from "next";
import "./globals.css";
import Providers from "./providers";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CookieConsent from "@/components/layout/CookieConsent";
import { siteConfig } from "@/lib/site-config";
import { getSiteSettings, getActiveAdBanner } from "@/lib/data";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} | ${siteConfig.slogan}`,
    template: `%s | ${siteConfig.name}`,
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: "/icon.svg",
  },
  description: siteConfig.description,
  keywords: [
    siteConfig.name,
    siteConfig.city,
    "Midyat Haber",
    "Midyat Muhabir",
    "Mardin Haberleri",
    "Son Dakika",
    "Midyat Nöbetçi Eczane",
    "Midyat Taziye İlanları",
    "Köşe Yazarları",
  ],
  authors: [{ name: `${siteConfig.name} Yazı İşleri` }],
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": `${siteConfig.url}/rss.xml`,
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: `${siteConfig.name} | ${siteConfig.slogan}`,
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    type: "website",
    locale: "tr_TR",
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} | ${siteConfig.slogan}`,
    description: siteConfig.description,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, headerAd] = await Promise.all([
    getSiteSettings(),
    getActiveAdBanner("HEADER_LEADERBOARD"),
  ]);

  return (
    <html lang="tr" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-[#f5f5f5] dark:bg-[#09090b] text-[#0a0a0a] dark:text-[#fafafa] font-sans">
        <Providers>
          <Header headerAd={headerAd} />
          <main className="flex-grow flex flex-col">{children}</main>
          <Footer settings={settings} />
          <CookieConsent />
        </Providers>
      </body>
    </html>
  );
}
