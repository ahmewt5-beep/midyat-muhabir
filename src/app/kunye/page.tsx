import { Metadata } from "next";
import { siteConfig } from "@/lib/site-config";
import { getSiteSettings } from "@/lib/data";
import { Mail, Phone, MapPin, Building, Scale, Server, FileText } from "lucide-react";

export const revalidate = 120;

export const metadata: Metadata = {
  title: "Resmi Künye ve İletişim",
  description: `${siteConfig.name} resmi künye bilgileri, imtiyaz sahibi, yazı işleri kadrosu, yayın ilkeleri ve iletişim bilgileri.`,
  alternates: { canonical: "/kunye" },
};

export default async function MastheadPage() {
  const settings = await getSiteSettings();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="pb-4 mb-8 border-b-2 border-black dark:border-white">
        <span className="text-[10px] font-black text-neutral-500 uppercase tracking-[0.2em]">
          TÜRK BASIN KANUNU GEREĞİNCE RESMİ BİLGİLENDİRME
        </span>
        <h1 className="font-masthead text-3xl font-black text-black dark:text-white mt-1">
          {settings.siteName} RESMİ KÜNYESİ
        </h1>
        <p className="text-xs text-neutral-500 mt-1">
          {settings.slogan} — 5187 Sayılı Basın Kanunu ve 5651 Sayılı Kanun kapsamında
          hazırlanmıştır.
        </p>
      </div>

      <div className="space-y-8">
        <section className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6">
          <h2 className="text-sm font-black text-black dark:text-white uppercase tracking-widest pb-3 mb-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center space-x-2">
            <Building className="h-4 w-4" />
            <span>Yönetim ve Yazı İşleri Kadrosu</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <span className="block text-neutral-500 font-bold uppercase text-[10px]">
                İmtiyaz Sahibi
              </span>
              <span className="font-black text-sm text-black dark:text-white">
                {settings.imtiyazSahibi}
              </span>
            </div>

            <div className="p-3.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <span className="block text-neutral-500 font-bold uppercase text-[10px]">
                Genel Yayın Yönetmeni
              </span>
              <span className="font-black text-sm text-black dark:text-white">
                {settings.genelYayinYonetmeni}
              </span>
            </div>

            <div className="p-3.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <span className="block text-neutral-500 font-bold uppercase text-[10px]">
                Sorumlu Yazı İşleri Müdürü
              </span>
              <span className="font-black text-sm text-black dark:text-white">
                {settings.yaziIsleriMuduru}
              </span>
            </div>

            <div className="p-3.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <span className="block text-neutral-500 font-bold uppercase text-[10px]">
                Haber Müdürü
              </span>
              <span className="font-black text-sm text-black dark:text-white">
                {settings.haberMuduru}
              </span>
            </div>

            <div className="p-3.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <span className="block text-neutral-500 font-bold uppercase text-[10px]">
                Hukuk Danışmanı
              </span>
              <span className="font-black text-sm text-black dark:text-white">
                {settings.hukukDanismani}
              </span>
            </div>

            <div className="p-3.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <span className="block text-neutral-500 font-bold uppercase text-[10px]">
                Yazılım &amp; Bilişim Altyapısı
              </span>
              <span className="font-black text-sm text-black dark:text-white">
                {siteConfig.masthead.yazilimBilisim}
              </span>
            </div>
          </div>
        </section>

        <section className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6">
          <h2 className="text-sm font-black text-black dark:text-white uppercase tracking-widest pb-3 mb-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center space-x-2">
            <MapPin className="h-4 w-4" />
            <span>Merkez İletişim Bilgileri</span>
          </h2>

          <div className="space-y-3 text-xs text-neutral-700 dark:text-neutral-300">
            <div className="flex items-start space-x-2">
              <MapPin className="h-4 w-4 text-black dark:text-white flex-shrink-0 mt-0.5" />
              <span>
                <strong>Yönetim Yeri &amp; Adres:</strong> {settings.address}
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <Phone className="h-4 w-4 text-black dark:text-white flex-shrink-0" />
              <span>
                <strong>Santral / Telefon:</strong> {settings.phone}
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <Mail className="h-4 w-4 text-black dark:text-white flex-shrink-0" />
              <span>
                <strong>E-Posta:</strong> {settings.email}
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <Server className="h-4 w-4 text-black dark:text-white flex-shrink-0" />
              <span>
                <strong>Yer Sağlayıcı:</strong> {siteConfig.masthead.yerSaglayici}
              </span>
            </div>
          </div>
        </section>

        <section
          id="reklam"
          className="bg-black text-white p-6 border-2 border-black dark:border-white"
        >
          <h2 className="text-sm font-black uppercase tracking-widest pb-2 mb-3 border-b border-neutral-800 flex items-center space-x-2">
            <FileText className="h-4 w-4" />
            <span>Reklam ve Sponsorluk Rezervasyonu</span>
          </h2>
          <p className="text-xs text-neutral-300 leading-relaxed mb-5">
            {settings.siteName} web sitesinde yer alan 728×90 Leaderboard, 970×90 Manşet Altı,
            300×250 Kare ve 300×600 Kule reklam alanları ile kurumsal tanıtım dosyaları için reklam
            departmanımızla iletişime geçebilirsiniz.
          </p>
          <div className="flex flex-wrap gap-3 text-xs font-black uppercase tracking-wider">
            <a
              href={`mailto:${settings.email}?subject=Reklam%20Rezervasyon%20Talebi`}
              className="px-4 py-2 bg-white text-black hover:bg-neutral-200 transition-colors"
            >
              Reklam Departmanına Yazın
            </a>
            <a
              href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(
                `Merhaba, ${settings.siteName}'e reklam vermek istiyorum.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 border border-white text-white hover:bg-white hover:text-black transition-colors"
            >
              WhatsApp Reklam Hattı
            </a>
          </div>
        </section>

        <section className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6 text-xs text-neutral-600 dark:text-neutral-400 space-y-2">
          <h3 className="font-black text-black dark:text-white uppercase tracking-widest mb-2 flex items-center space-x-2">
            <Scale className="h-4 w-4" />
            <span>Basın Meslek İlkeleri</span>
          </h3>
          <p>
            {settings.siteName}, Basın Ahlak Yasası&apos;na ve Türkiye Gazeteciler Cemiyeti Hak ve
            Sorumluluk Bildirgesi&apos;ne uymayı taahhüt eder.
          </p>
          <p>
            Sitemizde yayımlanan haber, köşe yazısı, röportaj ve görseller kaynak gösterilmeden
            iktibas edilemez. Köşe yazılarında dile getirilen görüşler yazarların şahsi fikirleridir.
          </p>
        </section>
      </div>
    </div>
  );
}
