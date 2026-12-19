"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Eye, Clock } from "lucide-react";
import { NewsItem } from "@/lib/mock-data";
import { getCategoryColor } from "@/lib/site-config";
import { formatRelativeTimeTr } from "@/lib/time";

interface MainHeadlineSliderProps {
  items: NewsItem[];
  sideItems: NewsItem[];
}

export default function MainHeadlineSlider({ items, sideItems }: MainHeadlineSliderProps) {
  const [activeTab, setActiveTab] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const headlines = items.slice(0, 15);
  const hotNews = sideItems.slice(0, 4);

  useEffect(() => {
    if (isPaused || headlines.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveTab((prev) => (prev + 1) % headlines.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [isPaused, headlines.length]);

  if (headlines.length === 0) return null;

  const safeTab = activeTab % headlines.length;
  const currentNews = headlines[safeTab];

  const handlePrev = () => {
    setActiveTab((prev) => (prev - 1 + headlines.length) % headlines.length);
  };

  const handleNext = () => {
    setActiveTab((prev) => (prev + 1) % headlines.length);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-8">
      {/* SOL: 1-15 NUMARALI KLASİK SİYAH-BEYAZ GAZETE MANŞETİ (8 KOLON) */}
      <div
        className="lg:col-span-8 flex flex-col bg-black overflow-hidden border border-neutral-300 dark:border-neutral-800 shadow-sm"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="relative h-[340px] sm:h-[420px] md:h-[460px] w-full bg-neutral-950 group">
          <Link href={`/haberler/${currentNews.slug}`} className="block relative h-full w-full">
            <Image
              src={currentNews.imageUrl}
              alt={currentNews.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 66vw"
              className="object-cover transition-opacity duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent" />

            <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 text-white space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`${getCategoryColor(currentNews.categorySlug).badge} text-[10px] font-black uppercase tracking-widest px-2.5 py-1`}
                >
                  {currentNews.category}
                </span>
                <span className="bg-black/80 text-amber-300 text-[10px] font-bold px-2 py-0.5 border border-amber-500/40 uppercase">
                  {currentNews.agency}
                </span>
                <span className="text-[11px] text-neutral-300 flex items-center space-x-1">
                  <Eye className="h-3 w-3" />
                  <span>{currentNews.views.toLocaleString("tr-TR")}</span>
                </span>
              </div>

              <h1 className="font-masthead text-xl sm:text-2xl md:text-3xl font-black text-white leading-tight drop-shadow hover:underline line-clamp-2">
                {currentNews.title}
              </h1>

              <p className="text-xs sm:text-sm text-neutral-200 line-clamp-2 leading-relaxed">
                {currentNews.summary}
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={handlePrev}
            className="absolute left-3 top-1/2 -translate-y-1/2 p-2 bg-black/75 hover:bg-white hover:text-black text-white transition-colors cursor-pointer"
            aria-label="Önceki Manşet"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-black/75 hover:bg-white hover:text-black text-white transition-colors cursor-pointer"
            aria-label="Sonraki Manşet"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* 1-15 Klasik Gazete Numaralı Şerit */}
        <div className="bg-black p-1.5 border-t border-neutral-800">
          <div className="grid grid-cols-5 sm:grid-cols-15 gap-1">
            {headlines.map((item, idx) => {
              const isActive = idx === safeTab;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(idx)}
                  onMouseEnter={() => setActiveTab(idx)}
                  className={`py-2 text-xs font-black transition-all text-center flex flex-col items-center justify-center cursor-pointer ${
                    isActive
                      ? "bg-red-600 text-white"
                      : "bg-neutral-900 text-neutral-300 hover:bg-neutral-800 hover:text-white"
                  }`}
                  title={`${idx + 1}. ${item.title}`}
                  aria-label={`${idx + 1}. Manşet`}
                >
                  <span>{idx + 1}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* SAĞ: YAN MANŞET — 4'LÜ SICAK GELİŞMELER */}
      <div className="lg:col-span-4 flex flex-col justify-between space-y-3">
        <div className="flex items-center justify-between pb-2 border-b-2 border-red-600">
          <h2 className="font-black text-xs sm:text-sm uppercase tracking-widest text-black dark:text-white flex items-center">
            <span className="w-2.5 h-2.5 bg-red-600 mr-2 inline-block" />
            GÜNÜN SICAK GELİŞMELERİ
          </h2>
          <Link
            href="/haberler"
            className="text-[11px] font-bold text-red-600 dark:text-red-400 hover:underline"
          >
            Tümü &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 flex-1">
          {hotNews.map((item) => (
            <Link
              key={item.id}
              href={`/haberler/${item.slug}`}
              className="group flex items-center space-x-3 p-2.5 bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 hover:border-red-600 transition-all"
            >
              <div className="relative h-20 w-28 flex-shrink-0 overflow-hidden bg-neutral-900">
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  fill
                  sizes="112px"
                  className="object-cover group-hover:scale-105 transition-transform duration-200"
                />
                <span
                  className={`absolute bottom-1 left-1 ${getCategoryColor(item.categorySlug).badge} text-[9px] font-black uppercase px-1.5 py-0.5`}
                >
                  {item.category}
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="text-xs font-extrabold text-neutral-900 dark:text-neutral-100 group-hover:underline line-clamp-2 leading-snug">
                  {item.title}
                </h3>
                <div className="flex items-center space-x-2 mt-1.5 text-[10px] text-neutral-500 dark:text-neutral-400">
                  <span className="flex items-center space-x-1">
                    <Clock className="h-2.5 w-2.5" />
                    <span>{formatRelativeTimeTr(item.createdAt)}</span>
                  </span>
                  <span>•</span>
                  <span>{item.views.toLocaleString("tr-TR")} okunma</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
