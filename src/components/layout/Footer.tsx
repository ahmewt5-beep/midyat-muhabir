import Link from "next/link";
import { Phone, MapPin, Mail, MessageSquare, ShieldCheck, Rss } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import type { SiteSettingsData } from "@/lib/data";
import BrandLogo from "./BrandLogo";
import NewsletterWidget from "@/components/widgets/NewsletterWidget";

interface FooterProps {
  settings?: SiteSettingsData;
}

export default function Footer({ settings }: FooterProps) {
  const siteName = settings?.siteName || siteConfig.name;
  const phone = settings?.phone || siteConfig.contact.phone;
  const whatsapp = settings?.whatsapp || siteConfig.contact.whatsapp;
  const email = settings?.email || siteConfig.contact.email;
  const address = settings?.address || siteConfig.contact.address;

  return (
    <footer className="bg-black text-neutral-300 border-t-4 border-black dark:border-neutral-800 mt-auto text-xs">
      {/* Üst Kısım: Siyah-Beyaz WhatsApp + Online Haber İhbar Bandı */}
      <div className="bg-neutral-950 border-b border-neutral-800 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center space-x-2.5 text-white">
            <MessageSquare className="h-4 w-4 flex-shrink-0" />
            <span className="font-black text-xs uppercase tracking-widest">
              HABER İHBAR HATTI:
            </span>
            <span className="text-xs text-neutral-400">
              Tanık olduğunuz olayları, fotoğraf ve videoları doğrudan yazı işlerine ulaştırın.
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <Link
              href="/ihbar"
              className="px-4 py-2 border border-white text-white hover:bg-white hover:text-black font-black text-xs uppercase tracking-wider transition-colors whitespace-nowrap"
            >
              Online İhbar Formu
            </Link>
            <a
              href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(
                `${siteName} Haber İhbarım Var`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-white text-black hover:bg-neutral-200 font-black text-xs uppercase tracking-wider transition-colors whitespace-nowrap"
            >
              WhatsApp: {phone}
            </a>
          </div>
        </div>
      </div>

      {/* Sabah Manşetleri E-Bülten Şeridi */}
      <NewsletterWidget variant="footer" />

      {/* Ana Footer Kolonları */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* 1. Kurumsal */}
          <div className="space-y-4">
            <BrandLogo inverted compact />
            <p className="text-neutral-400 text-[11px] leading-relaxed">
              {siteName}, ilkeli, hızlı ve bağımsız gazetecilik anlayışıyla Midyat, Mardin ve
              bölgeden son dakika gelişmelerini okuyucularına aktaran dijital haber platformudur.
            </p>
            <div className="pt-1 text-[11px] text-neutral-400 space-y-1.5">
              <div className="flex items-start space-x-2">
                <MapPin className="h-3.5 w-3.5 text-white flex-shrink-0 mt-0.5" />
                <span>{address}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="h-3.5 w-3.5 text-white flex-shrink-0" />
                <span>{phone}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="h-3.5 w-3.5 text-white flex-shrink-0" />
                <span>{email}</span>
              </div>
            </div>
          </div>

          {/* 2. Kategoriler */}
          <div>
            <h3 className="text-white font-black text-xs uppercase tracking-widest mb-3 pb-2 border-b border-neutral-800">
              HABER KATEGORİLERİ
            </h3>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
              {siteConfig.categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/kategori/${cat.slug}`}
                    className="text-neutral-400 hover:text-white transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 3. Servisler & Medya */}
          <div>
            <h3 className="text-white font-black text-xs uppercase tracking-widest mb-3 pb-2 border-b border-neutral-800">
              SERVİSLER & MEDYA
            </h3>
            <ul className="space-y-1.5 text-[11px]">
              <li>
                <Link href="/haberler" className="text-neutral-400 hover:text-white transition-colors">
                  Tüm Son Dakika Haberleri
                </Link>
              </li>
              <li>
                <Link href="/yazarlar" className="text-neutral-400 hover:text-white transition-colors">
                  Köşe Yazarları & Arşiv
                </Link>
              </li>
              <li>
                <Link href="/galeri" className="text-neutral-400 hover:text-white transition-colors">
                  Foto Galeri Haberleri
                </Link>
              </li>
              <li>
                <Link href="/video" className="text-neutral-400 hover:text-white transition-colors">
                  Video Haber Merkezi
                </Link>
              </li>
              <li>
                <Link href="/ecza" className="text-white font-bold hover:underline">
                  Nöbetçi Eczaneler Haritası
                </Link>
              </li>
              <li>
                <Link href="/taziyeler" className="text-neutral-400 hover:text-white transition-colors">
                  Vefat & Taziye İlanları
                </Link>
              </li>
              <li>
                <Link href="/rehber" className="text-neutral-400 hover:text-white transition-colors">
                  Midyat Gezi Rehberi
                </Link>
              </li>
              <li>
                <Link href="/ihbar" className="text-white font-bold hover:underline">
                  Vatandaş Haber İhbar Hattı
                </Link>
              </li>
              <li>
                <Link href="/kaydedilenler" className="text-neutral-400 hover:text-white transition-colors">
                  Okuma Listem
                </Link>
              </li>
              <li>
                <a
                  href="/rss.xml"
                  className="inline-flex items-center space-x-1 text-neutral-400 hover:text-white transition-colors"
                >
                  <Rss className="h-3 w-3" />
                  <span>RSS Haber Akışı</span>
                </a>
              </li>
            </ul>
          </div>

          {/* 4. Kurumsal & Hukuki */}
          <div>
            <h3 className="text-white font-black text-xs uppercase tracking-widest mb-3 pb-2 border-b border-neutral-800">
              KURUMSAL & YASAL
            </h3>
            <ul className="space-y-1.5 text-[11px]">
              <li>
                <Link href="/kunye" className="text-white font-bold hover:underline">
                  Resmi Gazete Künyesi
                </Link>
              </li>
              <li>
                <Link href="/kunye#reklam" className="text-neutral-400 hover:text-white transition-colors">
                  Reklam ve Sponsorluk
                </Link>
              </li>
              <li>
                <Link href="/copyright" className="text-neutral-400 hover:text-white transition-colors">
                  Telif Hakları & Alıntı Şartları
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-neutral-400 hover:text-white transition-colors">
                  Gizlilik & KVKK
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-neutral-400 hover:text-white transition-colors">
                  Kullanım Koşulları
                </Link>
              </li>
              <li>
                <Link href="/eula" className="text-neutral-400 hover:text-white transition-colors">
                  Erişim Sözleşmesi (EULA)
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-neutral-400 hover:text-white transition-colors">
                  Yazı İşleri / Editör Girişi
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Alt Telif Satırı */}
        <div className="border-t border-neutral-800 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between text-[11px] text-neutral-500 gap-3">
          <p>
            &copy; {new Date().getFullYear()} {siteName}. Tüm hakları saklıdır. İçerikler
            kaynak gösterilmeden kopyalanamaz.
          </p>
          <div className="flex items-center space-x-2 text-neutral-400">
            <span>5187 Sayılı Basın Kanunu Standartlarına Uygundur</span>
            <ShieldCheck className="h-4 w-4 text-white" />
          </div>
        </div>
      </div>
    </footer>
  );
}
