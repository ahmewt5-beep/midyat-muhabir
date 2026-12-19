"use client";

import Link from "next/link";
import Image from "next/image";
import { AdBannerItem, AdPlacement } from "@/lib/mock-data";
import { siteConfig } from "@/lib/site-config";
import { sanitizeUrl } from "@/lib/security";

interface AdBannerClientProps {
  ad: AdBannerItem | null;
  placement: AdPlacement;
  className?: string;
}

const SIZE_CLASSES: Record<AdPlacement, string> = {
  HEADER_LEADERBOARD: "w-[560px] xl:w-[728px] h-[78px]",
  MANSET_ALTI: "w-full max-w-[970px] h-[90px]",
  IN_ARTICLE: "w-full max-w-[728px] h-[90px]",
  SIDEBAR_TOP: "w-full max-w-[300px] h-[250px]",
  SIDEBAR_STICKY: "w-full max-w-[300px] h-[500px]",
};

export default function AdBannerClient({
  ad,
  placement,
  className = "",
}: AdBannerClientProps) {
  if (!ad || !ad.isActive) return null;

  const safeHref = sanitizeUrl(ad.targetUrl, "/kunye#reklam");
  const isExternal = safeHref.startsWith("http://") || safeHref.startsWith("https://");
  const safeImage = ad.imageUrl ? sanitizeUrl(ad.imageUrl, "") : "";

  const trackClick = () => {
    if (!ad.id) return;
    fetch("/api/ads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: ad.id, action: "click" }),
      keepalive: true,
    }).catch(() => {
      // Tıklama takibi engellense de yönlendirmeyi kesme
    });
  };

  const innerContent = safeImage ? (
    <div className={`relative overflow-hidden border border-neutral-300 dark:border-neutral-700 hover:opacity-95 transition-opacity ${SIZE_CLASSES[placement]}`}>
      <Image
        src={safeImage}
        alt={ad.altText || ad.title}
        fill
        sizes={placement.startsWith("SIDEBAR") ? "300px" : "(max-width: 768px) 100vw, 970px"}
        className="object-cover"
      />
    </div>
  ) : (
    <div
      className={`group flex flex-col items-center justify-center border border-dashed border-neutral-300 dark:border-neutral-700 bg-neutral-100/80 dark:bg-neutral-900/70 hover:border-black dark:hover:border-white transition-colors px-4 text-center ${SIZE_CLASSES[placement]}`}
    >
      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-500 dark:text-neutral-400">
        {siteConfig.name} • {ad.dimensions}
      </span>
      <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200 mt-0.5 group-hover:underline">
        {ad.title} — Reklam Rezervasyonu &rarr;
      </span>
    </div>
  );

  return (
    <div className={`flex flex-col items-center justify-center my-4 ${className}`}>
      <span className="text-[9px] uppercase tracking-[0.2em] text-neutral-400 dark:text-neutral-500 font-bold mb-1">
        REKLAM ALANI
      </span>

      {isExternal ? (
        <a
          href={safeHref}
          target="_blank"
          rel="noopener noreferrer sponsored"
          onClick={trackClick}
          className="block max-w-full"
          title={ad.title}
        >
          {innerContent}
        </a>
      ) : (
        <Link
          href={safeHref}
          onClick={trackClick}
          className="block max-w-full"
          title={ad.title}
        >
          {innerContent}
        </Link>
      )}
    </div>
  );
}
