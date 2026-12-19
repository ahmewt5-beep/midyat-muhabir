"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ShieldAlert, Check } from "lucide-react";
import { siteConfig } from "@/lib/site-config";

export default function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const consent = window.localStorage.getItem("cookieConsent");
    if (!consent) {
      const timer = window.setTimeout(() => {
        setIsVisible(true);
      }, 1500);
      return () => window.clearTimeout(timer);
    }
  }, []);

  const handleChoice = (choice: "accepted" | "declined") => {
    window.localStorage.setItem("cookieConsent", choice);
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-5 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-50">
      <div className="bg-white dark:bg-neutral-950 border-2 border-black dark:border-white p-5 shadow-2xl flex flex-col gap-4 text-neutral-900 dark:text-neutral-100">
        <div className="flex items-start space-x-3">
          <div className="p-2 bg-black dark:bg-white text-white dark:text-black flex-shrink-0">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-black uppercase tracking-wider">
              Çerez Politikası ve Gizlilik
            </h4>
            <p className="text-[11px] text-neutral-600 dark:text-neutral-400 leading-relaxed">
              {siteConfig.name} web sitemizde okuma deneyiminizi iyileştirmek ve tema tercihinizi
              saklamak için çerezler kullanıyoruz. Detaylar için{" "}
              <Link href="/privacy" className="text-black dark:text-white font-bold underline">
                Gizlilik Politikamızı
              </Link>{" "}
              inceleyebilirsiniz.
            </p>
          </div>
        </div>

        <div className="flex justify-end items-center gap-2 text-xs font-bold uppercase tracking-wider">
          <button
            type="button"
            onClick={() => handleChoice("declined")}
            className="px-3.5 py-1.5 border border-neutral-300 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:border-black dark:hover:border-white transition-colors cursor-pointer"
          >
            Sadece Zorunlu
          </button>
          <button
            type="button"
            onClick={() => handleChoice("accepted")}
            className="px-4 py-1.5 bg-black dark:bg-white text-white dark:text-black hover:opacity-85 flex items-center space-x-1.5 transition-opacity cursor-pointer"
          >
            <Check className="h-3.5 w-3.5" />
            <span>Kabul Et</span>
          </button>
        </div>
      </div>
    </div>
  );
}
