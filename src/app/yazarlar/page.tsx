import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { PenTool, ChevronRight } from "lucide-react";
import { getColumnistsWithColumns } from "@/lib/data";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Köşe Yazarları",
  description: `${siteConfig.name} gazetesinin tüm köşe yazarları, makaleleri ve güncel analizleri.`,
  alternates: { canonical: "/yazarlar" },
};

export const revalidate = 120;

export default async function ColumnistsPage() {
  const columnists = await getColumnistsWithColumns();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center space-x-3 pb-3 mb-8 border-b-2 border-black dark:border-white">
        <div className="p-2 bg-black dark:bg-white text-white dark:text-black">
          <PenTool className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-masthead text-2xl sm:text-3xl font-black text-black dark:text-white uppercase tracking-tight">
            KÖŞE YAZARLARI
          </h1>
          <p className="text-xs text-neutral-500">
            Fikir dünyasından en son yazılar, siyasi, ekonomik ve yerel analizler.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {columnists.map((c) => (
          <div
            key={c.id}
            className="group bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-5 hover:border-black dark:hover:border-white transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center space-x-4 mb-4">
                <div className="relative h-16 w-16 rounded-full overflow-hidden border-2 border-black dark:border-white flex-shrink-0 bg-neutral-200">
                  <Image
                    src={c.avatarUrl}
                    alt={c.name}
                    fill
                    sizes="64px"
                    className="object-cover grayscale group-hover:grayscale-0 transition-all duration-300"
                  />
                </div>
                <div>
                  <h2 className="font-black text-base text-black dark:text-white">
                    <Link href={`/yazarlar/${c.slug}`} className="hover:underline">
                      {c.name}
                    </Link>
                  </h2>
                  <span className="block text-[11px] font-black text-neutral-700 dark:text-neutral-300 uppercase tracking-widest">
                    {c.title}
                  </span>
                  <span className="text-[11px] text-neutral-500">{c.newspaperRole}</span>
                </div>
              </div>

              <div className="p-3.5 bg-neutral-50 dark:bg-neutral-900 border-l-2 border-black dark:border-white">
                <span className="text-[10px] font-black text-neutral-500 uppercase tracking-widest block mb-1">
                  SON YAZISI ({c.columns.length} Yazı)
                </span>
                <Link
                  href={`/kose-yazilari/${c.latestColumn.slug}`}
                  className="font-masthead font-black text-sm text-black dark:text-white hover:underline leading-snug line-clamp-2"
                >
                  &ldquo;{c.latestColumn.title}&rdquo;
                </Link>
                <p className="mt-1.5 text-xs text-neutral-600 dark:text-neutral-400 line-clamp-2">
                  {c.latestColumn.summary}
                </p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-xs font-black">
              <Link
                href={`/yazarlar/${c.slug}`}
                className="text-neutral-500 hover:text-black dark:hover:text-white flex items-center space-x-1"
              >
                <span>Yazar Arşivi</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>

              <Link
                href={`/kose-yazilari/${c.latestColumn.slug}`}
                className="text-black dark:text-white hover:underline"
              >
                Yazıyı Oku &rarr;
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
