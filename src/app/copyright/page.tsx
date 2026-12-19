import { Metadata } from "next";
import { Shield, Copyright } from "lucide-react";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Telif Hakkı Bildirimi",
  description: `${siteConfig.name} telif hakları, basın ilkeleri, fikri mülkiyet ve alıntı şartları.`,
};

export default function CopyrightPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 text-neutral-800 dark:text-neutral-200">
      <div className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6 sm:p-10 space-y-6">
        <div className="flex items-center space-x-4 border-b-2 border-black dark:border-white pb-5">
          <div className="p-2.5 bg-black dark:bg-white text-white dark:text-black">
            <Copyright className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-masthead text-xl sm:text-2xl font-black text-black dark:text-white uppercase tracking-tight">
              TELİF HAKKI VE ALINTI BİLDİRİMİ
            </h1>
            <p className="text-xs text-neutral-500 mt-1">
              &copy; {new Date().getFullYear()} {siteConfig.name}. Tüm Hakları Saklıdır.
            </p>
          </div>
        </div>

        <div className="bg-neutral-50 dark:bg-neutral-900 border-l-4 border-black dark:border-white text-xs p-4 flex items-start space-x-3 leading-relaxed">
          <Shield className="h-5 w-5 text-black dark:text-white flex-shrink-0 mt-0.5" />
          <div>
            <strong className="font-black block mb-1">
              5846 Sayılı Fikir ve Sanat Eserleri Kanunu Koruması:
            </strong>
            {siteConfig.name} gazetesinde yayımlanan özel haberler, köşe yazıları, fotoğraflar,
            video çekimleri ve editoryal içerikler yasal koruma altındadır.
          </div>
        </div>

        <div className="text-xs leading-relaxed space-y-4 text-neutral-600 dark:text-neutral-300">
          <section className="space-y-1.5">
            <h2 className="text-sm font-black text-black dark:text-white uppercase">
              1. Hak Sahibi ve Yayın Kapsamı
            </h2>
            <p>
              {siteConfig.url} internet sitesinde yer alan tüm özgün metinler, haber başlıkları ve
              köşe yazıları {siteConfig.name} Yayın Grubu&apos;na aittir. Ajans kaynaklı haberlerde
              ilgili ajansların telif hakları saklıdır.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-sm font-black text-black dark:text-white uppercase">
              2. Alıntı ve Kaynak Gösterme Şartları
            </h2>
            <p>
              Basın Kanunu uyarınca haberlerimizden makul ölçüde alıntı yapılabilir; ancak aktif
              bağlantı ve &ldquo;{siteConfig.name}&rdquo; ibaresi yer almak zorundadır.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-sm font-black text-black dark:text-white uppercase">
              3. İletişim ve Hukuki Başvuru
            </h2>
            <p>
              Telif hakkı bildirimleri ve tekzip talepleri için{" "}
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className="text-black dark:text-white font-black underline"
              >
                {siteConfig.contact.email}
              </a>{" "}
              adresinden bize ulaşabilirsiniz.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
