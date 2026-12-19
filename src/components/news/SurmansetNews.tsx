import Link from "next/link";
import Image from "next/image";
import { NewsItem } from "@/lib/mock-data";
import { getCategoryColor } from "@/lib/site-config";

interface SurmansetNewsProps {
  items: NewsItem[];
}

export default function SurmansetNews({ items }: SurmansetNewsProps) {
  if (!items || items.length === 0) return null;

  return (
    <section className="mb-6" aria-label="Sürmanşet Haberler">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {items.slice(0, 4).map((item) => {
          const catColor = getCategoryColor(item.categorySlug);
          return (
            <Link
              key={item.id}
              href={`/haberler/${item.slug}`}
              className="group flex flex-col bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 overflow-hidden hover:border-red-600 transition-all"
            >
              <div className="relative h-36 w-full overflow-hidden bg-neutral-900">
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span
                  className={`absolute top-2 left-2 ${catColor.badge} text-[10px] font-black uppercase tracking-widest px-2 py-0.5`}
                >
                  {item.category}
                </span>
              </div>

              <div className="p-3.5 flex-1 flex flex-col justify-between">
                <h2 className="font-extrabold text-xs sm:text-sm text-neutral-900 dark:text-neutral-100 group-hover:text-red-700 dark:group-hover:text-red-400 leading-snug line-clamp-2 transition-colors">
                  {item.title}
                </h2>
                <div className="mt-2.5 flex items-center justify-between text-[10px] text-neutral-500 font-bold uppercase tracking-wider">
                  <span className={catColor.text}>Sürmanşet</span>
                  <span>{item.agency}</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
