import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Camera, ArrowLeft, Calendar, Eye } from "lucide-react";
import { getPhotoGalleryBySlug } from "@/lib/data";
import { siteConfig } from "@/lib/site-config";
import PhotoGalleryViewer from "@/components/media/PhotoGalleryViewer";
import AdBanner from "@/components/ads/AdBanner";
import JsonLd from "@/components/layout/JsonLd";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const gallery = await getPhotoGalleryBySlug(slug);

  if (!gallery) return { title: "Galeri Bulunamadı" };

  return {
    title: `${gallery.title} — Foto Galeri`,
    description: gallery.description || `${gallery.title} — ${siteConfig.name} Foto Galeri`,
    alternates: { canonical: `/galeri/${gallery.slug}` },
    openGraph: {
      title: gallery.title,
      images: [{ url: gallery.coverImage }],
    },
  };
}

export default async function PhotoGalleryDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const gallery = await getPhotoGalleryBySlug(slug);

  if (!gallery) {
    notFound();
  }

  const photos =
    gallery.photos.length > 0
      ? gallery.photos
      : [{ url: gallery.coverImage, caption: gallery.title }];

  const baseUrl = siteConfig.url.replace(/\/$/, "");

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <JsonLd
        type="BreadcrumbList"
        data={{
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: baseUrl },
            { "@type": "ListItem", position: 2, name: "Foto Galeri", item: `${baseUrl}/galeri` },
            {
              "@type": "ListItem",
              position: 3,
              name: gallery.title,
              item: `${baseUrl}/galeri/${gallery.slug}`,
            },
          ],
        }}
      />
      <div className="mb-6">
        <Link
          href="/galeri"
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-neutral-500 hover:text-black dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Tüm Galerilere Dön</span>
        </Link>
      </div>

      <header className="mb-6 pb-4 border-b-2 border-black dark:border-white">
        <div className="inline-flex items-center space-x-1.5 bg-black dark:bg-white text-white dark:text-black text-[10px] font-black uppercase tracking-widest px-2.5 py-1 mb-2">
          <Camera className="h-3.5 w-3.5" />
          <span>FOTO GALERİ • {photos.length} KARE</span>
        </div>
        <h1 className="font-masthead text-2xl sm:text-3xl font-black text-black dark:text-white leading-tight">
          {gallery.title}
        </h1>
        <div className="flex items-center space-x-4 mt-2.5 text-xs text-neutral-500">
          <span className="flex items-center space-x-1">
            <Calendar className="h-3.5 w-3.5" />
            <span>{new Date(gallery.createdAt).toLocaleDateString("tr-TR")}</span>
          </span>
          <span>•</span>
          <span className="flex items-center space-x-1">
            <Eye className="h-3.5 w-3.5" />
            <span>{gallery.views.toLocaleString("tr-TR")} görüntülenme</span>
          </span>
        </div>
      </header>

      <PhotoGalleryViewer title={gallery.title} photos={photos} />

      <AdBanner placement="IN_ARTICLE" className="mt-8" />
    </div>
  );
}
