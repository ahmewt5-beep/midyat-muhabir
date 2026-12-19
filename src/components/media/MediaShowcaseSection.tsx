import Link from "next/link";
import Image from "next/image";
import { Camera, Play, ArrowRight, Video } from "lucide-react";
import { PhotoGalleryItem, VideoNewsItem } from "@/lib/mock-data";

interface MediaShowcaseSectionProps {
  videos: VideoNewsItem[];
  galleries: PhotoGalleryItem[];
}

export default function MediaShowcaseSection({
  videos,
  galleries,
}: MediaShowcaseSectionProps) {
  return (
    <section className="my-8" aria-label="Medya Galerisi ve Video Haber">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* SOL: VİDEO HABER MERKEZİ (6 KOLON) */}
        <div className="lg:col-span-6 bg-neutral-950 text-white p-5 border-t-4 border-t-red-600 border border-neutral-800">
          <div className="flex items-center justify-between pb-2.5 mb-4 border-b border-neutral-800">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-red-600 text-white">
                <Video className="h-4 w-4" />
              </div>
              <h2 className="font-black text-sm uppercase tracking-widest">VİDEO HABER</h2>
            </div>
            <Link
              href="/video"
              className="text-xs font-bold text-red-400 hover:text-red-300 flex items-center space-x-1 transition-colors"
            >
              <span>Tümü</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {videos[0] && (
            <div className="group mb-4">
              <Link href={`/video/${videos[0].slug}`} className="block">
                <div className="relative h-52 sm:h-60 w-full overflow-hidden bg-neutral-950 mb-2.5">
                  <Image
                    src={videos[0].thumbnailUrl}
                    alt={videos[0].title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover group-hover:scale-105 opacity-90 transition-all duration-300"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="h-14 w-14 rounded-full bg-red-600 text-white flex items-center justify-center group-hover:scale-110 shadow-lg transition-transform">
                      <Play className="h-6 w-6 fill-white ml-0.5" />
                    </div>
                  </div>
                  <span className="absolute bottom-2 right-2 bg-black/90 text-white text-[10px] font-mono font-bold px-2 py-0.5 border border-red-600/60">
                    {videos[0].duration}
                  </span>
                </div>
                <h3 className="font-masthead font-black text-sm sm:text-base text-white group-hover:text-red-400 line-clamp-2 transition-colors">
                  {videos[0].title}
                </h3>
              </Link>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-neutral-800">
            {videos.slice(1, 3).map((v) => (
              <Link key={v.id} href={`/video/${v.slug}`} className="group flex flex-col">
                <div className="relative h-24 w-full overflow-hidden bg-neutral-950 mb-1.5">
                  <Image
                    src={v.thumbnailUrl}
                    alt={v.title}
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="h-8 w-8 rounded-full bg-red-600/95 text-white flex items-center justify-center">
                      <Play className="h-4 w-4 fill-white ml-0.5" />
                    </div>
                  </div>
                  <span className="absolute bottom-1 right-1 bg-black/90 text-white text-[9px] font-mono px-1">
                    {v.duration}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-neutral-200 group-hover:text-red-400 line-clamp-2 transition-colors">
                  {v.title}
                </h4>
              </Link>
            ))}
          </div>
        </div>

        {/* SAĞ: FOTO GALERİ VİTRİNİ (6 KOLON) */}
        <div className="lg:col-span-6 bg-white dark:bg-[#121215] border-t-4 border-t-blue-600 border border-neutral-200 dark:border-neutral-800 p-5">
          <div className="flex items-center justify-between pb-2.5 mb-4 border-b-2 border-blue-600">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-blue-600 text-white">
                <Camera className="h-4 w-4" />
              </div>
              <h2 className="font-black text-sm uppercase tracking-widest text-black dark:text-white">
                FOTO GALERİ
              </h2>
            </div>
            <Link
              href="/galeri"
              className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center space-x-1 transition-colors"
            >
              <span>Tümü</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {galleries[0] && (
            <div className="group mb-4">
              <Link href={`/galeri/${galleries[0].slug}`} className="block">
                <div className="relative h-52 sm:h-60 w-full overflow-hidden bg-neutral-900 mb-2.5">
                  <Image
                    src={galleries[0].coverImage}
                    alt={galleries[0].title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-2.5 right-2.5 bg-blue-600 text-white text-[10px] font-black px-2.5 py-1 flex items-center space-x-1">
                    <Camera className="h-3 w-3" />
                    <span>{galleries[0].itemCount} FOTOĞRAF</span>
                  </div>
                </div>
                <h3 className="font-masthead font-black text-sm sm:text-base text-neutral-900 dark:text-white group-hover:underline line-clamp-2">
                  {galleries[0].title}
                </h3>
              </Link>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-neutral-200 dark:border-neutral-800">
            {galleries.slice(1, 3).map((g) => (
              <Link key={g.id} href={`/galeri/${g.slug}`} className="group flex flex-col">
                <div className="relative h-24 w-full overflow-hidden bg-neutral-900 mb-1.5">
                  <Image
                    src={g.coverImage}
                    alt={g.title}
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover group-hover:scale-105 transition-transform"
                  />
                  <span className="absolute bottom-1 right-1 bg-black/90 text-white text-[9px] font-bold px-1.5 py-0.5 flex items-center space-x-0.5">
                    <Camera className="h-2.5 w-2.5" />
                    <span>{g.itemCount}</span>
                  </span>
                </div>
                <h4 className="text-xs font-bold text-neutral-900 dark:text-neutral-100 group-hover:underline line-clamp-2">
                  {g.title}
                </h4>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
