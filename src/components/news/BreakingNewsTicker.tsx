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
    <div className="bg-red-50/70 dark:bg-neutral-950 border-b border-red-200 dark:border-red-900/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-11">
          {/* Klasik Kırmızı SON DAKİKA Rozeti */}
          <div className="flex-shrink-0 flex items-center bg-red-600 text-white px-3 sm:px-4 py-1.5 font-black text-[11px] sm:text-xs tracking-widest uppercase shadow-xs">
            <span className="relative flex h-2 w-2 mr-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-80"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
            </span>
            <span>SON DAKİKA</span>
          </div>

          {/* Kayan / Değişen Başlık */}
          <div className="flex-1 overflow-hidden px-3 sm:px-4">
            <Link
              href={`/haberler/${currentItem.slug}`}
              className="group flex items-center space-x-2 text-neutral-900 dark:text-neutral-100 hover:text-red-700 dark:hover:text-red-400 font-bold text-xs sm:text-sm tracking-tight truncate transition-colors"
            >
              <span className="text-[11px] font-mono text-red-600 dark:text-red-400 font-bold hidden sm:inline flex-shrink-0">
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
