"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { NewsItem } from "@/lib/mock-data";
import { formatRelativeTimeTr } from "@/lib/time";

interface BreakingNewsTickerProps {
  items: NewsItem[];
}

export default function BreakingNewsTicker({ items }: BreakingNewsTickerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!items || items.length <= 1) return;
    const interval = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, 5000);
    return () => window.clearInterval(interval);
  }, [items]);

  if (!items || items.length === 0) return null;

  const safeIndex = currentIndex % items.length;
  const currentItem = items[safeIndex];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % items.length);
  };

  return (
    <div className="bg-white dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-11">
          {/* Monokrom Siyah-Beyaz SON DAKİKA Rozeti */}
          <div className="flex-shrink-0 flex items-center bg-black dark:bg-white text-white dark:text-black px-3 sm:px-4 py-1.5 font-black text-[11px] sm:text-xs tracking-widest uppercase">
            <span className="relative flex h-2 w-2 mr-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white dark:bg-black opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-white dark:bg-black"></span>
            </span>
            <span>SON DAKİKA</span>
          </div>

          {/* Kayan / Değişen Başlık */}
          <div className="flex-1 overflow-hidden px-3 sm:px-4">
            <Link
              href={`/haberler/${currentItem.slug}`}
              className="group flex items-center space-x-2 text-neutral-900 dark:text-neutral-100 hover:underline font-bold text-xs sm:text-sm tracking-tight truncate"
            >
              <span className="text-[11px] font-mono text-neutral-400 hidden sm:inline flex-shrink-0">
                {formatRelativeTimeTr(currentItem.createdAt)}
              </span>
              <span className="truncate">{currentItem.title}</span>
            </Link>
          </div>

          {/* Kontroller */}
          <div className="flex-shrink-0 flex items-center space-x-1 pl-2 border-l border-neutral-200 dark:border-neutral-800">
            <span className="text-[10px] font-mono text-neutral-400 mr-1 hidden sm:inline">
              {safeIndex + 1}/{items.length}
            </span>
            <button
              type="button"
              onClick={handlePrev}
              className="p-1 text-neutral-500 hover:text-black dark:hover:text-white transition-colors cursor-pointer"
              aria-label="Önceki Flaş Haber"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="p-1 text-neutral-500 hover:text-black dark:hover:text-white transition-colors cursor-pointer"
              aria-label="Sonraki Flaş Haber"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
