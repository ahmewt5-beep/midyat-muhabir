import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { siteConfig, getCategoryColor } from "@/lib/site-config";
import { getPublishedNews } from "@/lib/data";
import { Calendar, Eye, Clock, Newspaper, ChevronLeft, ChevronRight, Rss } from "lucide-react";
import AdBanner from "@/components/ads/AdBanner";
import JsonLd from "@/components/layout/JsonLd";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ page?: string }>;
};

const PAGE_SIZE = 12;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const cat = siteConfig.categories.find((c) => c.slug === slug);

  if (!cat) return { title: "Kategori Bulunamadı" };

  return {
    title: `${cat.name} Haberleri`,
    description: `${cat.name} kategorisindeki en son haberler ve gelişmeler — ${siteConfig.name}.`,
    alternates: {
      canonical: `/kategori/${cat.slug}`,
      types: {
        "application/rss+xml": `${siteConfig.url.replace(/\/$/, "")}/kategori/${cat.slug}/rss.xml`,
      },
    },
  };
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const resolvedSearch = searchParams ? await searchParams : {};
  const currentCategory = siteConfig.categories.find((c) => c.slug === slug);

  if (!currentCategory) {
    notFound();
  }

  const allCategoryNews = await getPublishedNews({ categorySlug: slug, limit: 200 });
  const totalPages = Math.max(1, Math.ceil(allCategoryNews.length / PAGE_SIZE));
  const currentPage = Math.min(totalPages, Math.max(1, Number(resolvedSearch?.page) || 1));
  const pageItems = allCategoryNews.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const featured = currentPage === 1 ? pageItems[0] : undefined;
  const remaining = currentPage === 1 ? pageItems.slice(1) : pageItems;
  const baseUrl = siteConfig.url.replace(/\/$/, "");
  const catColor = getCategoryColor(currentCategory.slug);

  const pageHref = (p: number) =>
    p > 1 ? `/kategori/${currentCategory.slug}?page=${p}` : `/kategori/${currentCategory.slug}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <JsonLd
        type="BreadcrumbList"
        data={{
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: baseUrl },
            {
              "@type": "ListItem",
              position: 2,
              name: currentCategory.name,
              item: `${baseUrl}/kategori/${currentCategory.slug}`,
            },
          ],
        }}
      />

      {/* Başlık */}
      <div className={`flex flex-wrap items-center justify-between gap-3 pb-3 mb-6 border-b-2 ${catColor.border}`}>
        <div className="flex items-center space-x-3">
          <span className={`w-4 h-4 ${catColor.bar} inline-block`} />
          <div>
            <h1 className="font-masthead text-2xl sm:text-3xl font-black text-black dark:text-white uppercase tracking-tight">
              {currentCategory.name} HABERLERİ
            </h1>
            <p className="text-xs text-neutral-500">{currentCategory.description}</p>
          </div>
        </div>

        <a
          href={`/kategori/${currentCategory.slug}/rss.xml`}
          className="inline-flex items-center space-x-1.5 px-3 py-1.5 border border-neutral-300 dark:border-neutral-700 text-[11px] font-black uppercase tracking-wider text-neutral-700 dark:text-neutral-300 hover:border-black dark:hover:border-white"
        >
          <Rss className="h-3.5 w-3.5" />
          <span>Kategori RSS</span>
        </a>
      </div>

      {allCategoryNews.length === 0 ? (
        <div className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-12 text-center">
          <Newspaper className="h-9 w-9 text-neutral-400 mx-auto mb-3" />
          <p className="text-sm font-bold text-black dark:text-white">
            Bu kategoride henüz yayınlanmış haber bulunmuyor.
          </p>
          <Link
            href="/haberler"
            className="mt-4 inline-block px-4 py-2 bg-black dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-wider"
          >
            Tüm Haberlere Göz At
          </Link>
        </div>
      ) : (
        <>
          {featured && (
            <div className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 overflow-hidden hover:border-black dark:hover:border-white transition-all mb-8 lg:grid lg:grid-cols-12">
              <div className="lg:col-span-7 h-64 sm:h-96 relative bg-neutral-900">
                <Image
                  src={featured.imageUrl}
                  alt={featured.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover"
                />
                <span className={`absolute top-3 left-3 ${catColor.badge} text-[10px] font-black px-3 py-1 uppercase tracking-widest`}>
                  ÖNE ÇIKAN • {currentCategory.name}
                </span>
              </div>

              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-center">
                <div className="flex items-center space-x-3 text-xs text-neutral-500 mb-3">
                  <span className="flex items-center space-x-1">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{new Date(featured.createdAt).toLocaleDateString("tr-TR")}</span>
                  </span>
                  <span>•</span>
                  <span className="flex items-center space-x-1">
                    <Eye className="h-3.5 w-3.5" />
                    <span>{featured.views.toLocaleString("tr-TR")} okunma</span>
                  </span>
                </div>

                <h2 className="font-masthead text-xl sm:text-2xl font-black text-black dark:text-white hover:underline leading-snug mb-3">
                  <Link href={`/haberler/${featured.slug}`}>{featured.title}</Link>
                </h2>

                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed mb-5">
                  {featured.summary}
                </p>

                <div>
                  <Link
                    href={`/haberler/${featured.slug}`}
                    className="inline-block px-5 py-2.5 bg-black dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-wider hover:opacity-85 transition-opacity"
                  >
                    Haberin Devamı &rarr;
                  </Link>
                </div>
              </div>
            </div>
          )}

          <AdBanner placement="MANSET_ALTI" />

          {remaining.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
              {remaining.map((item) => (
                <article
                  key={item.id}
                  className="group bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 overflow-hidden hover:border-black dark:hover:border-white transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-48 w-full overflow-hidden bg-neutral-900">
                      <Image
                        src={item.imageUrl}
                        alt={item.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className={`absolute bottom-2 left-2 ${catColor.badge} text-[10px] font-black uppercase px-2 py-0.5`}>
                        {item.category}
                      </span>
                    </div>

                    <div className="p-4">
                      <div className="flex items-center space-x-2 text-[10px] text-neutral-500 mb-1.5">
                        <Clock className="h-3 w-3" />
                        <span>{new Date(item.createdAt).toLocaleDateString("tr-TR")}</span>
                        <span>•</span>
                        <span>{item.views.toLocaleString("tr-TR")} okunma</span>
                      </div>

                      <h3 className="font-masthead font-black text-sm sm:text-base text-black dark:text-white group-hover:underline leading-snug line-clamp-2">
                        <Link href={`/haberler/${item.slug}`}>{item.title}</Link>
                      </h3>

                      <p className="mt-2 text-xs text-neutral-600 dark:text-neutral-400 line-clamp-2 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 pt-0">
                    <Link
                      href={`/haberler/${item.slug}`}
                      className="text-xs font-black uppercase tracking-wider text-black dark:text-white hover:underline"
                    >
                      Haberi Oku &rarr;
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <nav
              aria-label="Kategori Sayfalaması"
              className="mt-10 flex flex-wrap items-center justify-center gap-2"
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
        </>
      )}
    </div>
  );
}
