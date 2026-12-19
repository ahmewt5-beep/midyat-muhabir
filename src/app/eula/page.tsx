import { Metadata } from "next";
import { ShieldCheck, Newspaper } from "lucide-react";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Kullanıcı Erişim Sözleşmesi (EULA)",
  description: `${siteConfig.name} dijital haber platformu kullanıcı lisans ve erişim sözleşmesi.`,
  alternates: { canonical: "/eula" },
};

export default function EulaPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 text-neutral-800 dark:text-neutral-200">
      <div className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6 sm:p-10 space-y-6">
        <div className="flex items-center space-x-4 border-b-2 border-black dark:border-white pb-5">
          <div className="p-2.5 bg-black dark:bg-white text-white dark:text-black">
            <Newspaper className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-masthead text-xl sm:text-2xl font-black text-black dark:text-white uppercase tracking-tight">
              SON KULLANICI ERİŞİM SÖZLEŞMESİ (EULA)
            </h1>
            <p className="text-xs text-neutral-500 mt-1">
              &copy; {new Date().getFullYear()} {siteConfig.name}. Tüm Hakları Saklıdır.
            </p>
          </div>
        </div>

        <div className="bg-neutral-50 dark:bg-neutral-900 border-l-4 border-black dark:border-white text-xs p-4 flex items-start space-x-3 leading-relaxed">
          <ShieldCheck className="h-5 w-5 text-black dark:text-white flex-shrink-0 mt-0.5" />
          <div>
            <strong className="font-black block mb-1">Erişim Şartları:</strong>
            {siteConfig.name} web portalına erişim sağlayarak bu sözleşmede yer alan tüm şartları
            kabul etmiş sayılırsınız.
          </div>
        </div>

        <div className="text-xs leading-relaxed space-y-4 text-neutral-600 dark:text-neutral-300">
          <section className="space-y-1.5">
            <h2 className="text-sm font-black text-black dark:text-white uppercase">
              1. Lisans Kapsamı
            </h2>
            <p>
              İşbu sözleşme, okuyuculara {siteConfig.name} dijital yayınlarını, haber arşivini, köşe
              yazılarını ve yerel bilgilendirme servislerini şahsi amaçlarla görüntüleme hakkı tanır.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-sm font-black text-black dark:text-white uppercase">
              2. Yasaklanan Faaliyetler
            </h2>
            <p>
              Haberlerin otomatik botlar (web scraping) yoluyla izinsiz çekilmesi, sunuculara aşırı
              yük bindirilmesi ve sistem güvenliğine müdahale edilmesi yasaktır.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-sm font-black text-black dark:text-white uppercase">
              3. Sorumluluk Reddi
            </h2>
            <p>
              Üst banttaki piyasa ve döviz verileri yalnızca bilgilendirme amaçlıdır, yatırım
              tavsiyesi niteliği taşımaz. Nöbetçi eczane ve taziye duyurularında acil durumlarda
              ilgili kurumla teyit edilmesi önerilir.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
