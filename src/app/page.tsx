import Link from "next/link";
import {
  getPublishedNews,
  getColumnistsWithColumns,
  getPhotoGalleries,
  getVideoNews,
  getPharmacies,
  getCondolences,
  getActivePoll,
  getSiteSettings,
} from "@/lib/data";
import { siteConfig } from "@/lib/site-config";
import JsonLd from "@/components/layout/JsonLd";
import BreakingNewsTicker from "@/components/news/BreakingNewsTicker";
import SurmansetNews from "@/components/news/SurmansetNews";
import MainHeadlineSlider from "@/components/news/MainHeadlineSlider";
import ColumnistsSection from "@/components/columnists/ColumnistsSection";
import CategoryNewsBlock from "@/components/news/CategoryNewsBlock";
import MediaShowcaseSection from "@/components/media/MediaShowcaseSection";
import AdBanner from "@/components/ads/AdBanner";
import PollWidget from "@/components/widgets/PollWidget";
import NewsletterWidget from "@/components/widgets/NewsletterWidget";
import { Moon, Users, TrendingUp, Phone } from "lucide-react";

export const revalidate = 60;

export default async function HomePage() {
  const [allNews, columnists, galleries, videos, dutyPharmacies, condolences, activePoll, settings] =
    await Promise.all([
      getPublishedNews({ limit: 80 }),
      getColumnistsWithColumns(),
      getPhotoGalleries(),
      getVideoNews(),
      getPharmacies(true),
      getCondolences(4),
      getActivePoll(),
      getSiteSettings(),
    ]);

  const mainHeadlines = allNews.filter((n) => n.headlineType === "MAIN").slice(0, 15);
  const surmansetItems = allNews.filter((n) => n.headlineType === "SURMANSET").slice(0, 4);
  const breakingItems = allNews.filter((n) => n.headlineType === "FLASH").slice(0, 8);

  // Yan manşet: ana manşette yer almayan taze NORMAL ve FLASH haberler (tekrar yok!)
  const mainIds = new Set(mainHeadlines.map((m) => m.id));
  const sideItems = allNews
    .filter((n) => !mainIds.has(n.id) && (n.headlineType === "NORMAL" || n.headlineType === "FLASH"))
    .slice(0, 4);

  const mostRead = [...allNews].sort((a, b) => b.views - a.views).slice(0, 5);

  const byCategory = (slug: string) => allNews.filter((n) => n.categorySlug === slug).slice(0, 5);

  const websiteSchema = {
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteConfig.url}/haberler?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  const organizationSchema = {
    name: settings.siteName,
    url: siteConfig.url,
    logo: `${siteConfig.url}/icon.svg`,
    description: siteConfig.description,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address,
      addressLocality: "Midyat",
      addressRegion: "Mardin",
      addressCountry: "TR",
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: settings.phone,
      contactType: "newsroom",
    },
  };

  return (
    <div className="space-y-6 pb-16">
      <JsonLd type="WebSite" data={websiteSchema} />
      <JsonLd type="NewsMediaOrganization" data={organizationSchema} />

      {/* 1. SON DAKİKA KAYAN BANDI */}
      <BreakingNewsTicker items={breakingItems.length > 0 ? breakingItems : allNews.slice(0, 4)} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 2. SÜRMANŞET (GÜNÜN EN KRİTİK 4 HABERİ) */}
        <SurmansetNews items={surmansetItems.length > 0 ? surmansetItems : allNews.slice(0, 4)} />

        {/* 3. 1-15 NUMARALI ANA GAZETE MANŞETİ + 4'LÜ YAN MANŞET */}
        <MainHeadlineSlider
          items={mainHeadlines.length > 0 ? mainHeadlines : allNews.slice(0, 15)}
          sideItems={sideItems.length > 0 ? sideItems : allNews.slice(0, 4)}
        />

        {/* 4. MANŞET ALTI TAM GENİŞLİK REKLAM ALANI (970x90) */}
        <AdBanner placement="MANSET_ALTI" className="my-6" />

        {/* 5. KÖŞE YAZARLARI VİTRİNİ */}
        <ColumnistsSection columnists={columnists} />

        {/* 6. İKİ KOLONLU GAZETE İÇERİK DÜZENİ (8 Kolon Haber + 4 Kolon Kenar Çubuğu) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 my-8">
          <div className="lg:col-span-8 space-y-8">
            <CategoryNewsBlock
              categoryName="MİDYAT & YEREL"
              categorySlug="yerel"
              items={byCategory("yerel")}
            />

            <CategoryNewsBlock
              categoryName="GÜNDEM"
              categorySlug="gundem"
              items={byCategory("gundem")}
            />

            <CategoryNewsBlock
              categoryName="EKONOMİ & PİYASALAR"
              categorySlug="ekonomi"
              items={byCategory("ekonomi")}
            />

            {/* VİDEO HABER & FOTO GALERİ VİTRİNİ */}
            <MediaShowcaseSection videos={videos} galleries={galleries} />

            <CategoryNewsBlock
              categoryName="ASAYİŞ & GÜVENLİK"
              categorySlug="asayis"
              items={byCategory("asayis")}
            />

            <CategoryNewsBlock
              categoryName="SPOR"
              categorySlug="spor"
              items={byCategory("spor")}
            />

            <CategoryNewsBlock
              categoryName="KÜLTÜR & SANAT"
              categorySlug="kultur-sanat"
              items={byCategory("kultur-sanat")}
            />
          </div>

          {/* SAĞ KENAR ÇUBUĞU (4 KOLON) */}
          <aside className="lg:col-span-4 space-y-6">
            <AdBanner placement="SIDEBAR_TOP" className="my-0" />

            {/* EN ÇOK OKUNANLAR */}
            <div className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-4">
              <div className="flex items-center space-x-2 pb-2.5 mb-3 border-b-2 border-black dark:border-white">
                <TrendingUp className="h-4 w-4 text-black dark:text-white" />
                <h3 className="font-black text-xs sm:text-sm uppercase tracking-widest text-black dark:text-white">
                  EN ÇOK OKUNANLAR
                </h3>
              </div>

              <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {mostRead.map((item, idx) => (
                  <Link
                    key={item.id}
                    href={`/haberler/${item.slug}`}
                    className="group py-2.5 flex items-start space-x-3 first:pt-0 last:pb-0"
                  >
                    <span className="flex-shrink-0 w-6 h-6 bg-neutral-100 dark:bg-neutral-800 text-black dark:text-white font-black text-xs flex items-center justify-center group-hover:bg-black group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-black transition-colors">
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-neutral-900 dark:text-neutral-100 group-hover:underline leading-snug line-clamp-2">
                        {item.title}
                      </h4>
                      <span className="text-[10px] text-neutral-500 mt-1 block">
                        {item.views.toLocaleString("tr-TR")} okunma
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* NÖBETÇİ ECZANELER */}
            <div className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-4">
              <div className="flex items-center justify-between pb-2.5 mb-3 border-b-2 border-black dark:border-white">
                <div className="flex items-center space-x-2">
                  <Moon className="h-4 w-4 text-black dark:text-white" />
                  <h3 className="font-black text-xs sm:text-sm uppercase tracking-widest text-black dark:text-white">
                    NÖBETÇİ ECZANELER
                  </h3>
                </div>
                <Link
                  href="/ecza"
                  className="text-[11px] font-bold text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white hover:underline"
                >
                  Harita &rarr;
                </Link>
              </div>

              <div className="space-y-3">
                {dutyPharmacies.slice(0, 3).map((p) => (
                  <div
                    key={p.id}
                    className="p-3 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-black text-xs text-black dark:text-white">{p.name}</h4>
                      <span className="bg-black dark:bg-white text-white dark:text-black text-[9px] font-black px-1.5 py-0.5 uppercase tracking-wider">
                        Nöbetçi
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-600 dark:text-neutral-400 mt-1 line-clamp-1">
                      {p.address}
                    </p>
                    <a
                      href={`tel:${p.phone.replace(/\s+/g, "")}`}
                      className="mt-2 inline-flex items-center space-x-1 text-[11px] font-black text-black dark:text-white hover:underline"
                    >
                      <Phone className="h-3 w-3" />
                      <span>{p.phone}</span>
                    </a>
                  </div>
                ))}
              </div>
            </div>

            {/* GÜNÜN ANKETİ */}
            <PollWidget initialPoll={activePoll} />

            {/* SABAH MANŞETLERİ E-BÜLTEN */}
            <NewsletterWidget variant="sidebar" />

            {/* VEFAT & TAZİYE İLANLARI */}
            <div className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-4">
              <div className="flex items-center justify-between pb-2.5 mb-3 border-b-2 border-black dark:border-white">
                <div className="flex items-center space-x-2">
                  <Users className="h-4 w-4 text-black dark:text-white" />
                  <h3 className="font-black text-xs sm:text-sm uppercase tracking-widest text-black dark:text-white">
                    VEFAT & TAZİYE
                  </h3>
                </div>
                <Link
                  href="/taziyeler"
                  className="text-[11px] font-bold text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white hover:underline"
                >
                  Tümü &rarr;
                </Link>
              </div>

              <div className="space-y-3">
                {condolences.slice(0, 3).map((c) => (
                  <div
                    key={c.id}
                    className="p-3 bg-neutral-50 dark:bg-neutral-900 border-l-2 border-black dark:border-white border-y border-r border-neutral-200 dark:border-neutral-800"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-black text-xs text-black dark:text-white">
                        {c.deceasedName}
                      </h4>
                      <span className="text-[10px] text-neutral-500">
                        {new Date(c.dateOfDeath).toLocaleDateString("tr-TR")}
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-600 dark:text-neutral-400 mt-1 line-clamp-1">
                      {c.condolenceAddress}
                    </p>
                    <div className="mt-1.5 text-[10px] text-neutral-500 flex items-center justify-between">
                      <span>{c.contactName}</span>
                      <a
                        href={`tel:${c.contactPhone.replace(/\s+/g, "")}`}
                        className="font-bold text-black dark:text-white hover:underline"
                      >
                        {c.contactPhone}
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* STICKY KULE REKLAM (300x600) */}
            <div className="sticky top-16">
              <AdBanner placement="SIDEBAR_STICKY" className="my-0" />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
