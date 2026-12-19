import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { NewsItem } from "@/lib/mock-data";
import { getCategoryColor } from "@/lib/site-config";

interface CategoryNewsBlockProps {
  categoryName: string;
  categorySlug: string;
  items: NewsItem[];
}

export default function CategoryNewsBlock({
  categoryName,
  categorySlug,
  items,
}: CategoryNewsBlockProps) {
  if (!items || items.length === 0) return null;

  const featured = items[0];
  const listItems = items.slice(1, 5);
  const catColor = getCategoryColor(categorySlug);

  return (
    <section className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-4 sm:p-5">
      {/* Renkli Gazete Kategori Başlık Çubuğu */}
      <div className={`flex items-center justify-between pb-2.5 mb-4 border-b-2 ${catColor.border}`}>
        <div className="flex items-center space-x-2">
          <span className={`w-3 h-3 ${catColor.bar} inline-block`} />
          <h2 className="font-black text-sm sm:text-base uppercase tracking-widest text-black dark:text-white">
            {categoryName}
          </h2>
        </div>
        <Link
          href={`/kategori/${categorySlug}`}
          className={`text-xs font-bold ${catColor.text} hover:underline flex items-center space-x-1 transition-colors`}
        >
          <span>Tümünü Gör</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Öne Çıkan Kategori Haberi (7 Kolon) */}
        {featured && (
          <div className="md:col-span-7 group flex flex-col justify-between">
            <Link href={`/haberler/${featured.slug}`} className="block">
              <div className="relative h-52 sm:h-56 w-full overflow-hidden bg-neutral-900 mb-3">
                <Image
                  src={featured.imageUrl}
                  alt={featured.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 45vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span
                  className={`absolute top-2.5 left-2.5 ${catColor.badge} text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5`}
                >
                  {featured.category}
                </span>
              </div>
              <h3 className="font-masthead font-black text-base sm:text-lg text-neutral-900 dark:text-white group-hover:underline leading-snug line-clamp-2">
                {featured.title}
              </h3>
              <p className="mt-1.5 text-xs text-neutral-600 dark:text-neutral-400 line-clamp-2 leading-relaxed">
                {featured.summary}
              </p>
            </Link>
          </div>
        )}

        {/* Diğer Kategori Haberleri (5 Kolon) */}
        <div className="md:col-span-5 flex flex-col divide-y divide-neutral-200 dark:divide-neutral-800">
          {listItems.map((item) => (
            <Link
              key={item.id}
              href={`/haberler/${item.slug}`}
              className="group py-2.5 first:pt-0 last:pb-0 flex items-center space-x-3"
            >
              <div className="relative h-16 w-20 flex-shrink-0 overflow-hidden bg-neutral-900">
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  fill
                  sizes="80px"
                  className="object-cover group-hover:scale-105 transition-transform duration-200"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-bold text-neutral-900 dark:text-neutral-100 group-hover:underline line-clamp-2 leading-snug">
                  {item.title}
                </h4>
                <span className="block mt-1 text-[10px] text-neutral-500">
                  {item.views.toLocaleString("tr-TR")} okunma
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
