import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getColumnistBySlug } from "@/lib/data";
import { siteConfig } from "@/lib/site-config";
import { Calendar, Eye, ArrowLeft, PenTool } from "lucide-react";
import JsonLd from "@/components/layout/JsonLd";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const author = await getColumnistBySlug(slug);

  if (!author) return { title: "Yazar Bulunamadı" };

  return {
    title: `${author.name} Yazıları ve Biyografisi`,
    description: `${author.name} tarafından ${siteConfig.name} gazetesinde kaleme alınan köşe yazıları arşivi.`,
    alternates: { canonical: `/yazarlar/${author.slug}` },
  };
}

export default async function ColumnistProfilePage({ params }: PageProps) {
  const { slug } = await params;
  const author = await getColumnistBySlug(slug);

  if (!author) {
    notFound();
  }

  const baseUrl = siteConfig.url.replace(/\/$/, "");

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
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
          ],
        }}
      />
      <div className="mb-6">
        <Link
          href="/yazarlar"
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-neutral-500 hover:text-black dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Tüm Yazarlara Dön</span>
        </Link>
      </div>

      {/* Yazar Kartı */}
      <div className="bg-white dark:bg-[#121215] border-2 border-black dark:border-white p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left mb-8">
        <div className="relative h-24 w-24 rounded-full overflow-hidden border-2 border-black dark:border-white flex-shrink-0 bg-neutral-200">
          <Image
            src={author.avatarUrl}
            alt={author.name}
            fill
            sizes="96px"
            className="object-cover grayscale"
          />
        </div>
        <div>
          <span className="bg-black dark:bg-white text-white dark:text-black text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5">
            {author.title}
          </span>
          <h1 className="font-masthead text-2xl sm:text-3xl font-black text-black dark:text-white mt-2">
            {author.name}
          </h1>
          <span className="text-xs font-bold text-neutral-500 block mt-0.5">
            {author.newspaperRole}
          </span>
          <p className="mt-3 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            {author.bio}
          </p>
        </div>
      </div>

      {/* Yazı Arşivi */}
      <div className="pb-3 mb-5 border-b-2 border-black dark:border-white flex items-center space-x-2">
        <PenTool className="h-4 w-4 text-black dark:text-white" />
        <h2 className="text-sm sm:text-base font-black text-black dark:text-white uppercase tracking-widest">
          {author.name} — KÖŞE YAZILARI ARŞİVİ ({author.columns.length})
        </h2>
      </div>

      <div className="space-y-4">
        {author.columns.map((col) => (
          <article
            key={col.id}
            className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-5 hover:border-black dark:hover:border-white transition-colors"
          >
            <div className="flex items-center space-x-3 text-[11px] text-neutral-500 mb-2">
              <span className="flex items-center space-x-1">
                <Calendar className="h-3.5 w-3.5" />
                <span>{new Date(col.createdAt).toLocaleDateString("tr-TR")}</span>
              </span>
              <span>•</span>
              <span className="flex items-center space-x-1">
                <Eye className="h-3.5 w-3.5" />
                <span>{col.views.toLocaleString("tr-TR")} okunma</span>
              </span>
            </div>

            <h3 className="font-masthead text-lg sm:text-xl font-black text-black dark:text-white hover:underline">
              <Link href={`/kose-yazilari/${col.slug}`}>{col.title}</Link>
            </h3>

            <p className="mt-2 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 line-clamp-2 leading-relaxed">
              {col.summary}
            </p>

            <div className="mt-3">
              <Link
                href={`/kose-yazilari/${col.slug}`}
                className="text-xs font-black uppercase tracking-wider text-black dark:text-white hover:underline"
              >
                Yazının Tamamını Oku &rarr;
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
