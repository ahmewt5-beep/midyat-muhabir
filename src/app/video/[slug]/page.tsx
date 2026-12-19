import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getVideoNewsBySlug } from "@/lib/data";
import { siteConfig } from "@/lib/site-config";
import { sanitizeUrl } from "@/lib/security";
import { Video, ArrowLeft, Calendar, Eye, ExternalLink, Play } from "lucide-react";
import AdBanner from "@/components/ads/AdBanner";
import JsonLd from "@/components/layout/JsonLd";

type PageProps = {
  params: Promise<{ slug: string }>;
};

function normalizeYouTubeEmbed(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  const watchMatch = trimmed.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/
  );
  if (watchMatch) {
    return `https://www.youtube-nocookie.com/embed/${watchMatch[1]}`;
  }
  return null;
}

function isDirectVideoFile(url: string): boolean {
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(url.trim());
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const video = await getVideoNewsBySlug(slug);

  if (!video) return { title: "Video Bulunamadı" };

  return {
    title: `${video.title} — Video Haber`,
    description: video.summary || `${video.title} — ${siteConfig.name} Video Haber`,
    alternates: { canonical: `/video/${video.slug}` },
    openGraph: {
      title: video.title,
      images: [{ url: video.thumbnailUrl }],
    },
  };
}

export default async function VideoDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const video = await getVideoNewsBySlug(slug);

  if (!video) {
    notFound();
  }

  const safeVideoUrl = sanitizeUrl(video.videoUrl, "");
  const youtubeEmbed = normalizeYouTubeEmbed(safeVideoUrl);
  const directVideo = isDirectVideoFile(safeVideoUrl);
  const baseUrl = siteConfig.url.replace(/\/$/, "");

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <JsonLd
        type="BreadcrumbList"
        data={{
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: baseUrl },
            { "@type": "ListItem", position: 2, name: "Video Haber", item: `${baseUrl}/video` },
            { "@type": "ListItem", position: 3, name: video.title, item: `${baseUrl}/video/${video.slug}` },
          ],
        }}
      />

      <div className="mb-6">
        <Link
          href="/video"
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-neutral-500 hover:text-black dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Tüm Videolara Dön</span>
        </Link>
      </div>

      <header className="mb-5 pb-4 border-b-2 border-black dark:border-white">
        <div className="inline-flex items-center space-x-1.5 bg-black dark:bg-white text-white dark:text-black text-[10px] font-black uppercase tracking-widest px-2.5 py-1 mb-2">
          <Video className="h-3.5 w-3.5" />
          <span>VİDEO HABER • {video.duration}</span>
        </div>
        <h1 className="font-masthead text-2xl sm:text-3xl font-black text-black dark:text-white leading-tight">
          {video.title}
        </h1>
        <div className="flex items-center space-x-4 mt-2.5 text-xs text-neutral-500">
          <span className="flex items-center space-x-1">
            <Calendar className="h-3.5 w-3.5" />
            <span>{new Date(video.createdAt).toLocaleDateString("tr-TR")}</span>
          </span>
          <span>•</span>
          <span className="flex items-center space-x-1">
            <Eye className="h-3.5 w-3.5" />
            <span>{video.views.toLocaleString("tr-TR")} izlenme</span>
          </span>
        </div>
      </header>

      {/* Akıllı Video Oynatıcı: YouTube / MP4 / X-Harici / Kapak Önizleme */}
      <div className="relative aspect-video w-full overflow-hidden bg-black border border-neutral-800 mb-6">
        {youtubeEmbed ? (
          <iframe
            src={youtubeEmbed}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        ) : directVideo ? (
          <video
            controls
            poster={video.thumbnailUrl}
            src={safeVideoUrl}
            className="w-full h-full object-contain bg-black"
          />
        ) : (
          <div className="relative w-full h-full">
            <Image
              src={video.thumbnailUrl}
              alt={video.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 896px"
              className="object-cover opacity-55"
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white bg-black/40">
              <div className="h-16 w-16 rounded-full bg-white text-black flex items-center justify-center mb-3 shadow-lg">
                <Play className="h-7 w-7 fill-black ml-1" />
              </div>
              {safeVideoUrl ? (
                <a
                  href={safeVideoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 px-5 py-2.5 bg-white text-black font-black text-xs uppercase tracking-wider hover:bg-neutral-200 transition-colors"
                >
                  <span>Videoyu Kaynağında İzle</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <p className="text-xs font-bold text-neutral-200 max-w-md">
                  Bu haberin video yayını hazırlanıyor. Editör panelinden YouTube veya MP4 video
                  bağlantısı eklendiğinde burada doğrudan oynatılacaktır.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <AdBanner placement="IN_ARTICLE" />

      <div className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6 text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed mt-6">
        <h2 className="font-black text-xs uppercase tracking-widest text-black dark:text-white mb-2">
          Video Özeti
        </h2>
        <p>{video.summary || `${video.title} — ${siteConfig.name} özel görüntülü haber yayını.`}</p>
      </div>
    </div>
  );
}
