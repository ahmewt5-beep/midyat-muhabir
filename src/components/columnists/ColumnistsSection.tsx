import Link from "next/link";
import Image from "next/image";
import { PenTool, ArrowRight } from "lucide-react";
import { Columnist } from "@/lib/mock-data";

interface ColumnistsSectionProps {
  columnists: Columnist[];
}

export default function ColumnistsSection({ columnists }: ColumnistsSectionProps) {
  if (!columnists || columnists.length === 0) return null;

  return (
    <section className="my-8" aria-label="Köşe Yazarları">
      <div className="flex items-center justify-between pb-2.5 mb-4 border-b-2 border-black dark:border-white">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 bg-black dark:bg-white text-white dark:text-black">
            <PenTool className="h-4 w-4" />
          </div>
          <h2 className="font-black text-sm sm:text-base uppercase tracking-widest text-black dark:text-white">
            KÖŞE YAZARLARI
          </h2>
        </div>
        <Link
          href="/yazarlar"
          className="text-xs font-bold text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white flex items-center space-x-1"
        >
          <span>Tüm Yazarlar</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {columnists.map((c) => (
          <div
            key={c.id}
            className="group flex flex-col justify-between bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-4 hover:border-black dark:hover:border-white transition-all text-center"
          >
            <div>
              {/* Siyah-Beyaz Gazete Portre Stili */}
              <div className="relative mx-auto h-18 w-18 rounded-full overflow-hidden border-2 border-black dark:border-white mb-3 bg-neutral-200">
                <Image
                  src={c.avatarUrl}
                  alt={c.name}
                  fill
                  sizes="72px"
                  className="object-cover grayscale group-hover:grayscale-0 transition-all duration-300"
                />
              </div>

              <h3 className="font-black text-xs text-black dark:text-white">
                <Link href={`/yazarlar/${c.slug}`} className="hover:underline">
                  {c.name}
                </Link>
              </h3>
              <span className="block text-[10px] text-neutral-500 font-bold uppercase mt-0.5 tracking-widest">
                {c.title}
              </span>

              <div className="mt-3 pt-2.5 border-t border-neutral-200 dark:border-neutral-800">
                <Link
                  href={`/kose-yazilari/${c.latestColumn.slug}`}
                  className="font-masthead font-bold text-xs text-neutral-800 dark:text-neutral-200 group-hover:underline leading-snug line-clamp-2"
                >
                  &ldquo;{c.latestColumn.title}&rdquo;
                </Link>
              </div>
            </div>

            <div className="mt-3">
              <Link
                href={`/kose-yazilari/${c.latestColumn.slug}`}
                className="inline-block text-[10px] font-black uppercase tracking-wider text-neutral-500 group-hover:text-black dark:group-hover:text-white transition-colors"
              >
                Yazıyı Oku &rarr;
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
