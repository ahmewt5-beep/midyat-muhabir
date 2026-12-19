import { Metadata } from "next";
import { FileText } from "lucide-react";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Kullanım Koşulları",
  description: `${siteConfig.name} internet sitesi kullanım koşulları, okuyucu ve yorum kuralları.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 text-neutral-800 dark:text-neutral-200">
      <div className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6 sm:p-10 space-y-6">
        <div className="flex items-center space-x-4 border-b-2 border-black dark:border-white pb-5">
          <div className="p-2.5 bg-black dark:bg-white text-white dark:text-black">
            <FileText className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-masthead text-xl sm:text-2xl font-black text-black dark:text-white uppercase tracking-tight">
              KULLANIM KOŞULLARI VE YAYIN ŞARTLARI
            </h1>
            <p className="text-xs text-neutral-500 mt-1">{siteConfig.name}</p>
          </div>
        </div>

        <div className="text-xs leading-relaxed space-y-4 text-neutral-600 dark:text-neutral-300">
          <section className="space-y-1.5">
            <h2 className="text-sm font-black text-black dark:text-white uppercase">
              1. Kabul Edilme ve Hizmet Kapsamı
            </h2>
            <p>
              {siteConfig.url} web sitesini ziyaret eden kullanıcılar işbu Kullanım
              Koşulları&apos;nı kabul etmiş sayılırlar. {siteConfig.name}, {siteConfig.city} ve
              çevresinden güncel haberler, köşe yazıları, nöbetçi eczane ve taziye duyuruları sunan
              bağımsız bir dijital medya platformudur.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-sm font-black text-black dark:text-white uppercase">
              2. Yorum ve Okuyucu Katılım Kuralları
            </h2>
            <p>
              Okuyucu yorumları editör onayından geçerek yayınlanır. Hakaret, nefret söylemi, suç
              teşkil eden ifadeler veya reklam içeren yorumlar yayınlanmaz. Yorumların hukuki
              sorumluluğu yazarına aittir.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-sm font-black text-black dark:text-white uppercase">
              3. Fikri Mülkiyet ve Alıntı
            </h2>
            <p>
              Doğrudan aktif bağlantı ve &ldquo;{siteConfig.name}&rdquo; açık kaynağı belirtilmeden
              içeriklerimizin izinsiz kopyalanması yasaktır.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
