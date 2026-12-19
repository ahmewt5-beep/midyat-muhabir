"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Sun, Calendar, Moon, ArrowUpRight, ArrowDownRight } from "lucide-react";
import {
  mockFinancialIndicators,
  mockWeather,
  FinancialIndicator,
  WeatherInfo,
} from "@/lib/mock-data";

export default function TopInfoBar() {
  const [weather, setWeather] = useState<WeatherInfo>(mockWeather);
  const [financial, setFinancial] = useState<FinancialIndicator[]>(mockFinancialIndicators);
  const [dateLabel, setDateLabel] = useState<string>("");

  useEffect(() => {
    const formatted = new Intl.DateTimeFormat("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
      weekday: "long",
    }).format(new Date());

    const frame = window.requestAnimationFrame(() => {
      setDateLabel(formatted);
    });

    let active = true;
    fetch("/api/live-indicators")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { weather?: WeatherInfo; financial?: FinancialIndicator[] } | null) => {
        if (!active || !data) return;
        if (data.weather) setWeather(data.weather);
        if (data.financial && data.financial.length > 0) setFinancial(data.financial);
      })
      .catch(() => {
        // Çevrimdışıysa yedek göstergeler kalsın
      });

    return () => {
      active = false;
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="bg-black text-neutral-300 text-xs border-b border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between py-1.5 gap-y-1.5 gap-x-4">
          {/* Sol: Tarih ve Midyat Canlı Hava Durumu */}
          <div className="flex items-center space-x-3 divide-x divide-neutral-800">
            <div className="flex items-center space-x-1.5 text-neutral-300 font-medium">
              <Calendar className="h-3.5 w-3.5 text-white" />
              <span className="truncate">{dateLabel || "Midyat Baskısı"}</span>
            </div>

            <div className="pl-3 flex items-center space-x-1.5 text-white">
              <Sun className="h-3.5 w-3.5 text-neutral-200" />
              <span className="font-bold">{weather.city}:</span>
              <span className="font-black">{weather.degree}°C</span>
              <span className="hidden sm:inline text-[11px] text-neutral-400">
                ({weather.condition})
              </span>
            </div>
          </div>

          {/* Orta: Canlı Piyasa & Döviz Kurları (Mobilde de kaydırılabilir) */}
          <div className="flex items-center space-x-4 overflow-x-auto scrollbar-none py-0.5 max-w-full">
            {financial.map((item) => (
              <div
                key={item.code}
                className="flex items-center space-x-1 whitespace-nowrap text-[11px]"
              >
                <span className="font-bold text-neutral-400">{item.name}</span>
                <span className="font-black text-white">{item.value}</span>
                <span className="inline-flex items-center text-[10px] font-semibold text-neutral-400">
                  {item.isUp ? (
                    <ArrowUpRight className="h-3 w-3 text-white" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3 text-neutral-500" />
                  )}
                  <span className="hidden xl:inline">{item.change}</span>
                </span>
              </div>
            ))}
          </div>

          {/* Sağ: Yerel Hızlı Erişim */}
          <div className="hidden md:flex items-center space-x-3 text-[11px] font-semibold">
            <Link
              href="/ihbar"
              className="px-2 py-0.5 bg-white text-black font-black uppercase tracking-wider hover:bg-neutral-200 transition-colors"
            >
              İhbar Hattı
            </Link>
            <Link
              href="/ecza"
              className="flex items-center space-x-1 text-neutral-300 hover:text-white transition-colors"
            >
              <Moon className="h-3 w-3" />
              <span>Nöbetçi Eczane</span>
            </Link>
            <span className="text-neutral-700">|</span>
            <Link href="/taziyeler" className="text-neutral-300 hover:text-white transition-colors">
              Taziye
            </Link>
            <span className="text-neutral-700">|</span>
            <Link href="/rehber" className="text-neutral-300 hover:text-white transition-colors">
              Gezi Rehberi
            </Link>
            <span className="text-neutral-700">|</span>
            <Link href="/kunye" className="text-neutral-400 hover:text-white transition-colors">
              Künye
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
