import { Metadata } from "next";
import { ShieldCheck, Lock } from "lucide-react";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Gizlilik Politikası ve KVKK",
  description: `${siteConfig.name} gizlilik politikası, KVKK kapsamında kişisel verilerin işlenmesi ve çerez politikası.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 text-neutral-800 dark:text-neutral-200">
      <div className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6 sm:p-10 space-y-6">
        <div className="flex items-center space-x-4 border-b-2 border-black dark:border-white pb-5">
          <div className="p-2.5 bg-black dark:bg-white text-white dark:text-black">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-masthead text-xl sm:text-2xl font-black text-black dark:text-white uppercase tracking-tight">
              GİZLİLİK POLİTİKASI &amp; KVKK AYDINLATMA METNİ
            </h1>
            <p className="text-xs text-neutral-500 mt-1">
              {siteConfig.name} — 6698 Sayılı Kişisel Verilerin Korunması Kanunu Kapsamında
              Hazırlanmıştır.
            </p>
          </div>
        </div>

        <div className="bg-neutral-50 dark:bg-neutral-900 border-l-4 border-black dark:border-white text-xs p-4 flex items-start space-x-3 leading-relaxed">
          <Lock className="h-5 w-5 text-black dark:text-white flex-shrink-0 mt-0.5" />
          <div>
            <strong className="font-black block mb-1">Okuyucu Veri Güvenliği Taahhüdümüz:</strong>
            Kişisel verilerinizin gizliliğini korumak bizim için önceliklidir. {siteConfig.name},
            6698 sayılı KVKK mevzuatına tam uyumlu olarak faaliyet göstermektedir.
          </div>
        </div>

        <div className="text-xs leading-relaxed space-y-4 text-neutral-600 dark:text-neutral-300">
          <section className="space-y-1.5">
            <h2 className="text-sm font-black text-black dark:text-white uppercase">
              1. Veri Sorumlusu
            </h2>
            <p>
              6698 sayılı Kanun uyarınca veri sorumlusu sıfatıyla {siteConfig.masthead.imtiyazSahibi}{" "}
              tarafından kişisel verileriniz aşağıda açıklanan çerçevede işlenebilmektedir.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-sm font-black text-black dark:text-white uppercase">
              2. Toplanan Kişisel Veriler ve Amaçları
            </h2>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li>
                <strong>İletişim Bilgileri:</strong> Yorum yapma, üyelik veya haber ihbarı sırasında
                paylaştığınız ad-soyad ve e-posta verileri.
              </li>
              <li>
                <strong>Trafik ve Cihaz Verileri:</strong> Site güvenliği, performans ve tema
                tercihleri için kullanılan zorunlu teknik çerezler.
              </li>
            </ul>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-sm font-black text-black dark:text-white uppercase">
              3. KVKK Kapsamındaki Haklarınız
            </h2>
            <p>
              KVKK&apos;nın 11. maddesi uyarınca verilerinizin işlenip işlenmediğini öğrenme,
              düzeltilmesini veya silinmesini talep etme haklarınız için{" "}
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
