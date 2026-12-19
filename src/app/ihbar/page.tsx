import type { Metadata } from "next";
import Link from "next/link";
import { Megaphone, Phone, MessageSquare, Shield, ArrowLeft } from "lucide-react";
import { getSiteSettings } from "@/lib/data";
import { siteConfig } from "@/lib/site-config";
import CitizenTipForm from "@/components/portal/CitizenTipForm";
import JsonLd from "@/components/layout/JsonLd";

export const revalidate = 120;

export const metadata: Metadata = {
  title: "Vatandaş Haber İhbar Hattı",
  description:
    "Midyat ve çevresinde tanık olduğunuz gelişmeleri, fotoğraf ve bilgilerinizi doğrudan Midyat Muhabir yazı işleri masasına iletin.",
  alternates: { canonical: "/ihbar" },
};

export default async function IhbarPage() {
  const settings = await getSiteSettings();
  const baseUrl = siteConfig.url.replace(/\/$/, "");

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      <JsonLd
        type="BreadcrumbList"
        data={{
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: baseUrl },
            { "@type": "ListItem", position: 2, name: "Haber İhbar Hattı", item: `${baseUrl}/ihbar` },
          ],
        }}
      />

      <div className="mb-6">
        <Link
          href="/"
          className="inline-flex items-center space-x-1.5 text-xs font-black uppercase tracking-wider text-neutral-500 hover:text-black dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Ana Sayfaya Dön</span>
        </Link>
      </div>

      {/* Siyah-Beyaz Gazete Başlığı */}
      <div className="border-t-4 border-b-2 border-black dark:border-white py-5 mb-8">
        <div className="flex items-center space-x-2 text-[11px] font-black uppercase tracking-[0.25em] text-neutral-500 mb-2">
          <Megaphone className="h-4 w-4 text-black dark:text-white" />
          <span>DOĞRUDAN YAZI İŞLERİ MASASI</span>
        </div>
        <h1 className="font-masthead text-3xl sm:text-4xl font-black text-black dark:text-white tracking-tight">
          Vatandaş Haber İhbar Hattı
        </h1>
        <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400 max-w-2xl">
          Midyat, Estel, çevre mahalle ve köylerde yaşanan gelişmeleri, belediye veya altyapı
          sorunlarını, kültürel etkinlikleri ve son dakika olaylarını muhabirlerimize doğrudan
          ulaştırabilirsiniz.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8">
          <CitizenTipForm />
        </div>

        <aside className="lg:col-span-4 space-y-5">
          <div className="bg-black text-white p-6 space-y-4">
            <h2 className="font-masthead text-lg font-black uppercase tracking-wider border-b border-neutral-800 pb-2">
              Hızlı İletişim Hatları
            </h2>
            <p className="text-xs text-neutral-300 leading-relaxed">
              Fotoğraf ve video dosyalarınızı doğrudan WhatsApp ihbar hattımız üzerinden de
              paylaşabilirsiniz.
            </p>
            <a
              href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(
                `${settings.siteName} Haber İhbarım Var`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center space-x-2 w-full py-3 bg-white text-black font-black text-xs uppercase tracking-wider hover:bg-neutral-200 transition-colors"
            >
              <MessageSquare className="h-4 w-4" />
              <span>WhatsApp İhbar Hattı</span>
            </a>
            <div className="flex items-center space-x-2 text-xs text-neutral-300 pt-2 border-t border-neutral-800">
              <Phone className="h-4 w-4 text-white" />
              <span className="font-bold">{settings.phone}</span>
            </div>
          </div>

          <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 p-6 space-y-3">
            <div className="flex items-center space-x-2 text-xs font-black uppercase tracking-wider text-black dark:text-white">
              <Shield className="h-4 w-4" />
              <span>Editoryal İlkelerimiz</span>
            </div>
            <ul className="space-y-2 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed list-disc pl-4">
              <li>İhbarcının kimlik ve iletişim bilgileri kesinlikle üçüncü taraflarla paylaşılmaz.</li>
              <li>Gönderilen tüm ihbarlar muhabirlerimiz tarafından yerinde teyit edildikten sonra yayınlanır.</li>
              <li>Kişilik haklarını ihlal eden veya doğrulanamayan iddialar yayına alınmaz.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
