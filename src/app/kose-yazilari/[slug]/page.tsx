import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getColumnBySlug, getApprovedComments } from "@/lib/data";
import { siteConfig } from "@/lib/site-config";
import { Calendar, Eye, ArrowLeft } from "lucide-react";
import AdBanner from "@/components/ads/AdBanner";
import JsonLd from "@/components/layout/JsonLd";
import ArticleReader from "@/components/news/ArticleReader";
import CommentsSection from "@/components/news/CommentsSection";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const result = await getColumnBySlug(slug);

  if (!result) {
    return { title: "Köşe Yazısı Bulunamadı" };
  }

  return {
    title: `${result.column.title} - ${result.author.name}`,
    description: result.column.summary,
    alternates: { canonical: `/kose-yazilari/${result.column.slug}` },
    openGraph: {
      title: `${result.column.title} — ${result.author.name}`,
      description: result.column.summary,
      type: "article",
    },
  };
}

export default async function ColumnDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const result = await getColumnBySlug(slug);

  if (!result) {
    notFound();
  }

  const { column, author } = result;
  const comments = await getApprovedComments({ columnId: column.id });
  const baseUrl = siteConfig.url.replace(/\/$/, "");
  const canonicalUrl = `${baseUrl}/kose-yazilari/${column.slug}`;

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <JsonLd
        type="BreadcrumbList"
        data={{
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: baseUrl },
            { "@type": "ListItem", position: 2, name: "Köşe Yazarları", item: `${baseUrl}/yazarlar` },
            {
              "@type": "ListItem",
              position: 3,
              name: author.name,
              item: `${baseUrl}/yazarlar/${author.slug}`,
            },
            { "@type": "ListItem", position: 4, name: column.title, item: canonicalUrl },
          ],
        }}
      />

      <div className="mb-6">
        <Link
          href="/yazarlar"
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-neutral-500 hover:text-black dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Tüm Köşe Yazarlarına Dön</span>
        </Link>
      </div>

      {/* Yazar & Başlık Kutusu */}
      <header className="bg-white dark:bg-[#121215] border-2 border-black dark:border-white p-6 sm:p-8 mb-8">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
          <Link href={`/yazarlar/${author.slug}`} className="flex-shrink-0">
            <div className="relative h-20 w-20 rounded-full overflow-hidden border-2 border-black dark:border-white mx-auto">
              <Image
                src={author.avatarUrl}
                alt={author.name}
                fill
                sizes="80px"
                className="object-cover grayscale"
              />
            </div>
          </Link>
          <div className="flex-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="bg-black dark:bg-white text-white dark:text-black text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5">
                {author.title}
              </span>
              <span className="text-xs font-bold text-neutral-500">{author.newspaperRole}</span>
            </div>
            <h2 className="text-lg font-black text-black dark:text-white mt-1.5">
              <Link href={`/yazarlar/${author.slug}`} className="hover:underline">
                {author.name}
              </Link>
            </h2>
            <p className="text-xs text-neutral-500 mt-1">{author.bio}</p>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-neutral-200 dark:border-neutral-800">
          <h1 className="font-masthead text-2xl sm:text-3xl md:text-4xl font-black text-black dark:text-white leading-tight">
            {column.title}
          </h1>

          <div className="flex items-center space-x-4 mt-3 text-xs text-neutral-500">
            <span className="flex items-center space-x-1">
              <Calendar className="h-3.5 w-3.5" />
              <span>{new Date(column.createdAt).toLocaleDateString("tr-TR")}</span>
            </span>
            <span className="flex items-center space-x-1">
              <Eye className="h-3.5 w-3.5" />
              <span>{column.views.toLocaleString("tr-TR")} okunma</span>
            </span>
          </div>
        </div>
      </header>

      <AdBanner placement="IN_ARTICLE" />

      <div className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6 sm:p-8 mt-6">
        <ArticleReader
          title={`${column.title} — ${author.name}`}
          summary={column.summary}
          content={column.content}
          shareUrl={canonicalUrl}
          serif
          bookmark={{
            slug: column.slug,
            title: `${column.title} — ${author.name}`,
            category: author.title,
            imageUrl: author.avatarUrl,
            href: `/kose-yazilari/${column.slug}`,
            kind: "column",
          }}
        />

        <CommentsSection columnId={column.id} initialComments={comments} />
      </div>
    </article>
  );
}
