import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Video, Play, Calendar } from "lucide-react";
import { getVideoNews } from "@/lib/data";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Video Haber Merkezi",
  description: `${siteConfig.name} özel görüntüleri, röportajlar ve son dakika video haberleri.`,
  alternates: { canonical: "/video" },
};

export const revalidate = 120;

export default async function VideoIndexPage() {
  const videos = await getVideoNews();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center space-x-3 pb-3 mb-8 border-b-2 border-black dark:border-white">
        <div className="p-2 bg-black dark:bg-white text-white dark:text-black">
          <Video className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-masthead text-2xl sm:text-3xl font-black text-black dark:text-white uppercase tracking-tight">
            VİDEO HABER MERKEZİ
          </h1>
          <p className="text-xs text-neutral-500">
            Olay anı görüntüleri, özel röportajlar ve Midyat belgeselleri.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {videos.map((item) => (
          <Link
            key={item.id}
            href={`/video/${item.slug}`}
            className="group bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 overflow-hidden hover:border-black dark:hover:border-white transition-all flex flex-col justify-between"
          >
            <div>
              <div className="relative h-52 w-full overflow-hidden bg-black">
                <Image
                  src={item.thumbnailUrl}
                  alt={item.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover group-hover:scale-105 opacity-90 transition-transform duration-300"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="h-12 w-12 rounded-full bg-white text-black flex items-center justify-center group-hover:scale-110 shadow transition-transform">
                    <Play className="h-5 w-5 fill-black ml-0.5" />
                  </div>
                </div>
                <span className="absolute bottom-2 right-2 bg-black text-white text-[10px] font-mono font-bold px-2 py-0.5">
                  {item.duration}
                </span>
              </div>

              <div className="p-4">
                <div className="flex items-center space-x-2 text-[10px] text-neutral-500 mb-1.5">
                  <Calendar className="h-3 w-3" />
                  <span>{new Date(item.createdAt).toLocaleDateString("tr-TR")}</span>
                  <span>•</span>
                  <span>{item.views.toLocaleString("tr-TR")} izlenme</span>
                </div>

                <h2 className="font-masthead font-black text-base text-black dark:text-white group-hover:underline leading-snug line-clamp-2">
                  {item.title}
                </h2>
              </div>
            </div>

            <div className="p-4 pt-0">
              <span className="text-xs font-black uppercase tracking-wider text-black dark:text-white group-hover:underline">
                Videoyu İzle &rarr;
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
