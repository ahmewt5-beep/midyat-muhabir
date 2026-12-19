import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Calendar, RefreshCw, ArrowLeft, ArrowRight, Eye, Tag } from "lucide-react";
import { getNewsBySlug, getPublishedNews, getApprovedComments } from "@/lib/data";
import { siteConfig, getCategoryColor } from "@/lib/site-config";
import { formatTurkishDateTime } from "@/lib/time";
import AdBanner from "@/components/ads/AdBanner";
import JsonLd from "@/components/layout/JsonLd";
import ArticleReader from "@/components/news/ArticleReader";
import CommentsSection from "@/components/news/CommentsSection";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getNewsBySlug(slug);

  if (!article) {
    return { title: "Haber Bulunamadı" };
  }

  return {
    title: article.title,
    description: article.summary,
    alternates: { canonical: `/haberler/${article.slug}` },
    openGraph: {
      title: article.title,
      description: article.summary,
      images: [{ url: article.imageUrl }],
      type: "article",
      publishedTime: article.createdAt,
      modifiedTime: article.updatedAt || article.createdAt,
    },
  };
}

export default async function NewsDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const article = await getNewsBySlug(slug);

  if (!article) {
    notFound();
  }

  const [allNews, sameCategoryNews, comments] = await Promise.all([
    getPublishedNews({ limit: 40 }),
    getPublishedNews({ categorySlug: article.categorySlug, limit: 8 }),
    getApprovedComments({ newsId: article.id }),
  ]);

  const currentIndex = allNews.findIndex((n) => n.slug === article.slug);
  const prevArticle = currentIndex > 0 ? allNews[currentIndex - 1] : null;
  const nextArticle =
    currentIndex >= 0 && currentIndex < allNews.length - 1 ? allNews[currentIndex + 1] : null;

  const sameCategoryOthers = sameCategoryNews.filter((n) => n.slug !== article.slug);
  const inlineRelated = sameCategoryOthers[0] || allNews.find((n) => n.slug !== article.slug) || null;
  const sidebarNews = allNews.filter((n) => n.slug !== article.slug).slice(0, 5);
  const bottomContinuation = sameCategoryOthers.slice(0, 3);

  const baseUrl = siteConfig.url.replace(/\/$/, "");
  const canonicalUrl = `${baseUrl}/haberler/${article.slug}`;

  const createdMs = new Date(article.createdAt).getTime();
  const updatedMs = article.updatedAt ? new Date(article.updatedAt).getTime() : createdMs;
  const showUpdated = Number.isFinite(updatedMs) && updatedMs - createdMs > 60_000;
  const isExclusive = article.agency.toLocaleLowerCase("tr-TR").includes("özel");

  const newsArticleSchema = {
    headline: article.title,
    description: article.summary,
    image: [article.imageUrl],
    datePublished: article.createdAt,
    dateModified: article.updatedAt || article.createdAt,
    articleSection: article.category,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    author: {
      "@type": "Person",
      name: article.author.name,
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      logo: {
        "@type": "ImageObject",
        url: `${baseUrl}/icon.svg`,
      },
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <JsonLd type="NewsArticle" data={newsArticleSchema} />
      <JsonLd
        type="BreadcrumbList"
        data={{
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: baseUrl },
            {
              "@type": "ListItem",
              position: 2,
              name: article.category,
              item: `${baseUrl}/kategori/${article.categorySlug}`,
            },
            { "@type": "ListItem", position: 3, name: article.title, item: canonicalUrl },
          ],
        }}
      />

      {/* Breadcrumb Gezinme */}
      <nav
        aria-label="Sayfa Yolu"
        className="mb-5 flex flex-wrap items-center gap-2 text-xs font-bold text-neutral-500"
      >
        <Link href="/" className="hover:text-black dark:hover:text-white transition-colors">
          Ana Sayfa
        </Link>
        <span>/</span>
        <Link
          href={`/kategori/${article.categorySlug}`}
          className="hover:text-black dark:hover:text-white transition-colors"
        >
          {article.category}
        </Link>
        <span>/</span>
        <span className="text-neutral-800 dark:text-neutral-200 line-clamp-1">{article.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* SOL: HABER DETAYI (8 KOLON) */}
        <article className="lg:col-span-8 bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <Link
              href={`/kategori/${article.categorySlug}`}
              className={`${getCategoryColor(article.categorySlug).badge} text-[10px] font-black px-3 py-1 uppercase tracking-widest`}
            >
              {article.category}
            </Link>
            {isExclusive && (
              <span className="border-2 border-red-600 bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 text-[10px] font-black px-2.5 py-0.5 uppercase tracking-widest">
                ÖZEL HABER
              </span>
            )}
            <span className="border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 text-[10px] font-bold px-2.5 py-1 uppercase">
              Kaynak: {article.agency}
            </span>
          </div>

          <h1 className="font-masthead text-2xl sm:text-3xl md:text-4xl font-black text-black dark:text-white leading-tight mb-4">
            {article.title}
          </h1>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-500 border-y border-neutral-200 dark:border-neutral-800 py-3 mb-6">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <span className="flex items-center space-x-1">
                <Calendar className="h-3.5 w-3.5" />
                <span>Yayınlanma: {formatTurkishDateTime(article.createdAt)}</span>
              </span>
              {showUpdated && article.updatedAt && (
                <span className="flex items-center space-x-1 text-neutral-700 dark:text-neutral-300 font-semibold">
                  <RefreshCw className="h-3 w-3" />
                  <span>Güncelleme: {formatTurkishDateTime(article.updatedAt)}</span>
                </span>
              )}
              <span className="flex items-center space-x-1">
                <Eye className="h-3.5 w-3.5" />
                <span>{article.views.toLocaleString("tr-TR")} okunma</span>
              </span>
            </div>
            <span className="font-bold text-neutral-800 dark:text-neutral-200">
              Editör: {article.author.name}
            </span>
          </div>

          {/* Ana Görsel (next/image priority) */}
          <div className="relative aspect-[16/10] w-full overflow-hidden mb-6 bg-neutral-950">
            <Image
              src={article.imageUrl}
              alt={article.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 820px"
              className="object-cover"
            />
          </div>

          {/* Haber İçi Reklam */}
          <AdBanner placement="IN_ARTICLE" />

          {/* Yazı Boyutu Kontrollü, Zengin Metinli & Kaydetmeli Okuma Alanı */}
          <ArticleReader
            title={article.title}
            summary={article.summary}
            content={article.content}
            shareUrl={canonicalUrl}
            relatedArticle={
              inlineRelated
                ? {
                    title: inlineRelated.title,
                    slug: inlineRelated.slug,
                    category: inlineRelated.category,
                    imageUrl: inlineRelated.imageUrl,
                  }
                : null
            }
            bookmark={{
              slug: article.slug,
              title: article.title,
              category: article.category,
              imageUrl: article.imageUrl,
              href: `/haberler/${article.slug}`,
              kind: "news",
            }}
          />

          {/* Etiketler (SEO İndeksli /etiket/[tag]) */}
          {article.tags.length > 0 && (
            <div className="mt-6 pt-4 border-t border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-neutral-500 flex items-center">
                <Tag className="h-3 w-3 mr-1" />
                Etiketler:
              </span>
              {article.tags.map((t) => (
                <Link
                  key={t}
                  href={`/etiket/${encodeURIComponent(t)}`}
                  className="px-2.5 py-1 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 text-xs font-bold hover:border-black dark:hover:border-white"
                >
                  #{t}
                </Link>
              ))}
            </div>
          )}

          {/* Önceki / Sonraki Haber Geçişi */}
          {(prevArticle || nextArticle) && (
            <div className="mt-8 pt-6 border-t border-neutral-200 dark:border-neutral-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {prevArticle ? (
                <Link
                  href={`/haberler/${prevArticle.slug}`}
                  className="group p-4 border border-neutral-200 dark:border-neutral-800 hover:border-black dark:hover:border-white transition-colors"
                >
                  <span className="inline-flex items-center space-x-1 text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1">
                    <ArrowLeft className="h-3 w-3" />
                    <span>Önceki Haber</span>
                  </span>
                  <p className="font-masthead text-sm font-black text-black dark:text-white group-hover:underline line-clamp-2">
                    {prevArticle.title}
                  </p>
                </Link>
              ) : (
                <div />
              )}

              {nextArticle && (
                <Link
                  href={`/haberler/${nextArticle.slug}`}
                  className="group p-4 border border-neutral-200 dark:border-neutral-800 hover:border-black dark:hover:border-white transition-colors sm:text-right"
                >
                  <span className="inline-flex items-center space-x-1 text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1">
                    <span>Sonraki Haber</span>
                    <ArrowRight className="h-3 w-3" />
                  </span>
                  <p className="font-masthead text-sm font-black text-black dark:text-white group-hover:underline line-clamp-2">
                    {nextArticle.title}
                  </p>
                </Link>
              )}
            </div>
          )}

          {/* Aynı Kategoriden Okumaya Devam Et */}
          {bottomContinuation.length > 0 && (
            <section className="mt-8 pt-6 border-t-2 border-black dark:border-white">
              <h2 className="text-xs font-black uppercase tracking-[0.2em] text-black dark:text-white mb-4">
                {article.category} KATEGORİSİNDEN DİĞER HABERLER
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {bottomContinuation.map((item) => (
                  <Link
                    key={item.id}
                    href={`/haberler/${item.slug}`}
                    className="group border border-neutral-200 dark:border-neutral-800 hover:border-black dark:hover:border-white transition-colors overflow-hidden flex flex-col"
                  >
                    <div className="relative aspect-[16/10] w-full bg-neutral-900">
                      <Image
                        src={item.imageUrl}
                        alt={item.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 240px"
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-3">
                      <h3 className="font-masthead text-xs font-black text-black dark:text-white group-hover:underline line-clamp-2 leading-snug">
                        {item.title}
                      </h3>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Okuyucu Yorumları */}
          <CommentsSection newsId={article.id} initialComments={comments} />
        </article>

        {/* SAĞ KENAR ÇUBUĞU (4 KOLON) */}
        <aside className="lg:col-span-4 space-y-6">
          <AdBanner placement="SIDEBAR_TOP" className="my-0" />

          <div className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-4">
            <h3 className="font-black text-xs sm:text-sm uppercase tracking-widest text-black dark:text-white pb-2.5 mb-3 border-b-2 border-black dark:border-white">
              GÜNÜN DİĞER ÖNE ÇIKANLARI
            </h3>
            <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {sidebarNews.map((item) => (
                <Link
                  key={item.id}
                  href={`/haberler/${item.slug}`}
                  className="group py-3 flex items-start space-x-3 first:pt-0 last:pb-0"
                >
                  <div className="relative h-16 w-20 flex-shrink-0 overflow-hidden bg-neutral-900">
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      sizes="80px"
                      className="object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-neutral-900 dark:text-neutral-100 group-hover:underline leading-snug line-clamp-2">
                      {item.title}
                    </h4>
                    <span className="text-[10px] text-neutral-500 mt-1 block">
                      {item.category} • {item.views.toLocaleString("tr-TR")} okunma
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="sticky top-16">
            <AdBanner placement="SIDEBAR_STICKY" className="my-0" />
          </div>
        </aside>
      </div>
    </div>
  );
}
