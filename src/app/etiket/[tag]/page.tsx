import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Hash, Clock, ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { getNewsByTag } from "@/lib/data";
import { siteConfig, getCategoryColor } from "@/lib/site-config";
import { formatTurkishDate } from "@/lib/time";
import JsonLd from "@/components/layout/JsonLd";

export const revalidate = 60;

type PageProps = {
  params: Promise<{ tag: string }>;
  searchParams: Promise<{ page?: string }>;
};

const PAGE_SIZE = 12;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { tag } = await params;
  const decoded = decodeURIComponent(tag);
  return {
    title: `#${decoded} Haberleri`,
    description: `${siteConfig.name} arşivinde #${decoded} etiketiyle yayınlanan son dakika haberleri ve gelişmeler.`,
    alternates: { canonical: `/etiket/${encodeURIComponent(decoded)}` },
  };
}

export default async function TagArchivePage({ params, searchParams }: PageProps) {
  const { tag } = await params;
  const { page } = await searchParams;
  const decodedTag = decodeURIComponent(tag);

  const allTagged = await getNewsByTag(decodedTag);
  const totalPages = Math.max(1, Math.ceil(allTagged.length / PAGE_SIZE));
  const currentPage = Math.min(totalPages, Math.max(1, Number(page) || 1));
  const items = allTagged.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const baseUrl = siteConfig.url.replace(/\/$/, "");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      <JsonLd
        type="BreadcrumbList"
        data={{
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: baseUrl },
            { "@type": "ListItem", position: 2, name: "Haberler", item: `${baseUrl}/haberler` },
            {
              "@type": "ListItem",
              position: 3,
              name: `#${decodedTag}`,
              item: `${baseUrl}/etiket/${encodeURIComponent(decodedTag)}`,
            },
          ],
        }}
      />

      <div className="mb-5">
        <Link
          href="/haberler"
          className="inline-flex items-center space-x-1.5 text-xs font-black uppercase tracking-wider text-neutral-500 hover:text-black dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Tüm Haberler</span>
        </Link>
      </div>

      <div className="border-t-4 border-b-2 border-black dark:border-white py-5 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center space-x-1.5 text-[11px] font-black uppercase tracking-[0.25em] text-neutral-500 mb-1.5">
            <Hash className="h-3.5 w-3.5 text-black dark:text-white" />
            <span>KONU / ETİKET ARŞİVİ</span>
          </div>
          <h1 className="font-masthead text-3xl sm:text-4xl font-black text-black dark:text-white">
            #{decodedTag}
          </h1>
        </div>
        <span className="text-xs font-black uppercase tracking-wider text-neutral-500">
          {allTagged.length} haber bulundu
        </span>
      </div>

      {items.length === 0 ? (
        <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 p-12 text-center space-y-4">
          <p className="text-sm font-bold text-neutral-700 dark:text-neutral-300">
            &ldquo;#{decodedTag}&rdquo; etiketiyle eşleşen haber bulunamadı.
          </p>
          <Link
            href="/haberler"
            className="inline-block px-5 py-2.5 bg-black dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-wider"
          >
            Tüm Haberlere Göz At
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((article) => (
              <Link
                key={article.id}
                href={`/haberler/${article.slug}`}
                className="group bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 hover:border-black dark:hover:border-white transition-colors flex flex-col overflow-hidden"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-200 dark:bg-neutral-900">
                  <Image
                    src={article.imageUrl}
                    alt={article.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span
                    className={`absolute top-2 left-2 px-2 py-0.5 ${getCategoryColor(article.categorySlug).badge} text-[10px] font-black uppercase tracking-wider`}
                  >
                    {article.category}
                  </span>
                </div>
                <div className="p-4 flex flex-col flex-1 justify-between space-y-3">
                  <div>
                    <h2 className="font-masthead text-base font-black text-black dark:text-white leading-snug group-hover:underline line-clamp-2">
                      {article.title}
                    </h2>
                    <p className="mt-2 text-xs text-neutral-600 dark:text-neutral-400 line-clamp-2 leading-relaxed">
                      {article.summary}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-neutral-500 pt-2 border-t border-neutral-100 dark:border-neutral-900">
                    <span className="inline-flex items-center space-x-1">
                      <Clock className="h-3 w-3" />
                      <span>{formatTurkishDate(article.createdAt)}</span>
                    </span>
                    <span className="font-bold text-neutral-700 dark:text-neutral-300">
                      {article.agency}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Sayfalama"
              className="mt-10 flex items-center justify-center space-x-2"
            >
              {currentPage > 1 && (
                <Link
                  href={`/etiket/${encodeURIComponent(decodedTag)}?page=${currentPage - 1}`}
                  className="inline-flex items-center space-x-1 px-3 py-2 border border-neutral-300 dark:border-neutral-700 text-xs font-black hover:border-black dark:hover:border-white"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Önceki</span>
                </Link>
              )}
              <span className="px-4 py-2 text-xs font-black text-neutral-600 dark:text-neutral-400">
                Sayfa {currentPage} / {totalPages}
              </span>
              {currentPage < totalPages && (
                <Link
                  href={`/etiket/${encodeURIComponent(decodedTag)}?page=${currentPage + 1}`}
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
