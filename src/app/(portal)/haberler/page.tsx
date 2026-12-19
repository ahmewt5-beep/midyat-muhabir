import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Calendar, ArrowRight, Newspaper, Clock, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { getPublishedNews } from "@/lib/data";
import { siteConfig, getCategoryColor } from "@/lib/site-config";
import AdBanner from "@/components/ads/AdBanner";

export const metadata: Metadata = {
  title: "Son Dakika Haberler",
  description: `${siteConfig.name} gazetesinin tüm son dakika gelişmeleri, manşetleri ve haber arşivi.`,
  alternates: { canonical: "/haberler" },
};

type NewsPageProps = {
  searchParams?: Promise<{
    search?: string;
    page?: string;
  }>;
};

const PAGE_SIZE = 12;

export default async function NewsPage({ searchParams }: NewsPageProps) {
  const resolvedParams = searchParams ? await searchParams : {};
  const query = resolvedParams?.search?.trim() || "";

  const allNews = await getPublishedNews({
    search: query || undefined,
    limit: 200,
  });

  const totalPages = Math.max(1, Math.ceil(allNews.length / PAGE_SIZE));
  const currentPage = Math.min(totalPages, Math.max(1, Number(resolvedParams?.page) || 1));
  const news = allNews.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const featured = currentPage === 1 ? news[0] : undefined;
  const gridNews = currentPage === 1 ? news.slice(1) : news;

  const pageHref = (p: number) => {
    const params = new URLSearchParams();
    if (query) params.set("search", query);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return qs ? `/haberler?${qs}` : "/haberler";
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Başlık */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 pb-3 border-b-2 border-black dark:border-white">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-black dark:bg-white text-white dark:text-black">
            <Newspaper className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-masthead text-2xl sm:text-3xl font-black tracking-tight text-black dark:text-white uppercase">
              {query ? `ARAMA SONUÇLARI: "${query}"` : "SON DAKİKA HABER MERKEZİ"}
            </h1>
            <p className="text-xs text-neutral-500">
              {query
                ? `Aramanızla eşleşen ${allNews.length} haber bulundu.`
                : `Toplam ${allNews.length} güncel haber • Sayfa ${currentPage}/${totalPages}`}
            </p>
          </div>
        </div>
      </div>

      {allNews.length === 0 ? (
        <div className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-12 text-center my-8">
          <Search className="h-10 w-10 text-neutral-400 mx-auto mb-3" />
          <h3 className="text-base font-black text-black dark:text-white">
            Aramanızla eşleşen haber bulunamadı.
          </h3>
          <p className="text-xs text-neutral-500 mt-1">
            Farklı anahtar kelimeler deneyebilir veya tüm son dakika haberlerine göz atabilirsiniz.
          </p>
          <div className="mt-5">
            <Link
              href="/haberler"
              className="inline-block px-5 py-2.5 bg-black dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-wider"
            >
              Tüm Haberleri Göster
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {featured && (
            <div className="relative bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 overflow-hidden lg:grid lg:grid-cols-12 hover:border-black dark:hover:border-white transition-all">
              <div className="lg:col-span-7 h-64 sm:h-96 relative bg-neutral-900">
                <Image
                  src={featured.imageUrl}
                  alt={featured.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover"
                />
                <div className="absolute top-3 left-3 bg-red-600 text-white text-[10px] font-black px-3 py-1 uppercase tracking-widest">
                  ÖNE ÇIKAN
                </div>
              </div>

              <div className="p-6 sm:p-8 lg:col-span-5 flex flex-col justify-center">
                <div className="flex items-center space-x-2 text-xs text-neutral-500 mb-3">
                  <span className="flex items-center space-x-1">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{new Date(featured.createdAt).toLocaleDateString("tr-TR")}</span>
                  </span>
                  <span>•</span>
                  <span className="font-black text-black dark:text-white uppercase">
                    {featured.category}
                  </span>
                  <span>• {featured.agency}</span>
                </div>

                <h2 className="font-masthead text-xl sm:text-2xl font-black text-black dark:text-white mb-3 hover:underline leading-tight">
                  <Link href={`/haberler/${featured.slug}`}>{featured.title}</Link>
                </h2>

                <p className="text-neutral-600 dark:text-neutral-400 text-xs sm:text-sm leading-relaxed mb-6">
                  {featured.summary}
                </p>

                <div>
                  <Link
                    href={`/haberler/${featured.slug}`}
                    className="inline-flex items-center space-x-2 bg-black dark:bg-white text-white dark:text-black font-black text-xs uppercase tracking-wider px-5 py-2.5 hover:opacity-85 transition-opacity"
                  >
                    <span>Haberin Devamı</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          )}

          <AdBanner placement="MANSET_ALTI" />

          {gridNews.length > 0 && (
            <div>
              <h3 className="text-sm font-black text-black dark:text-white uppercase tracking-widest pb-2 mb-5 border-b-2 border-black dark:border-white">
                {currentPage === 1 ? "DİĞER GÜNCEL HABERLER" : `HABER ARŞİVİ — SAYFA ${currentPage}`}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {gridNews.map((article) => (
                  <article
                    key={article.id}
                    className="group bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 overflow-hidden flex flex-col justify-between hover:border-black dark:hover:border-white transition-all"
                  >
                    <div>
                      <div className="h-48 overflow-hidden relative bg-neutral-900">
                        <Image
                          src={article.imageUrl}
                          alt={article.title}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <span
                          className={`absolute bottom-2 left-2 ${getCategoryColor(article.categorySlug).badge} text-[10px] font-black uppercase px-2 py-0.5`}
                        >
                          {article.category}
                        </span>
                      </div>

                      <div className="p-4">
                        <div className="flex items-center space-x-2 text-[10px] text-neutral-500 mb-1.5">
                          <Clock className="h-3 w-3" />
                          <span>{new Date(article.createdAt).toLocaleDateString("tr-TR")}</span>
                          <span>•</span>
                          <span>{article.views.toLocaleString("tr-TR")} okunma</span>
                        </div>

                        <h4 className="font-masthead font-black text-sm sm:text-base text-black dark:text-white group-hover:underline line-clamp-2 leading-snug">
                          <Link href={`/haberler/${article.slug}`}>{article.title}</Link>
                        </h4>

                        <p className="mt-2 text-xs text-neutral-600 dark:text-neutral-400 line-clamp-2 leading-relaxed">
                          {article.summary}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 pt-0">
                      <Link
                        href={`/haberler/${article.slug}`}
                        className="text-xs font-black uppercase tracking-wider text-black dark:text-white hover:underline"
                      >
                        Haberi Oku &rarr;
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* Sayfalama */}
          {totalPages > 1 && (
            <nav
              aria-label="Haber Sayfalaması"
              className="pt-4 flex flex-wrap items-center justify-center gap-2"
            >
              {currentPage > 1 && (
                <Link
                  href={pageHref(currentPage - 1)}
                  className="inline-flex items-center space-x-1 px-3 py-2 border border-neutral-300 dark:border-neutral-700 text-xs font-black hover:border-black dark:hover:border-white"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Önceki</span>
                </Link>
              )}

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Link
                  key={p}
                  href={pageHref(p)}
                  aria-current={p === currentPage ? "page" : undefined}
                  className={`px-3.5 py-2 text-xs font-black border transition-colors ${
                    p === currentPage
                      ? "bg-black text-white border-black dark:bg-white dark:text-black dark:border-white"
                      : "border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:border-black dark:hover:border-white"
                  }`}
                >
                  {p}
                </Link>
              ))}

              {currentPage < totalPages && (
                <Link
                  href={pageHref(currentPage + 1)}
                  className="inline-flex items-center space-x-1 px-3 py-2 border border-neutral-300 dark:border-neutral-700 text-xs font-black hover:border-black dark:hover:border-white"
                >
                  <span>Sonraki</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </nav>
          )}
        </div>
      )}
    </div>
  );
}
