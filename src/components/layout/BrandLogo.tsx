import Link from "next/link";
import { siteConfig } from "@/lib/site-config";

interface BrandLogoProps {
  inverted?: boolean;
  compact?: boolean;
}

export default function BrandLogo({ inverted = false, compact = false }: BrandLogoProps) {
  return (
    <Link href="/" className="inline-flex items-center space-x-3 group select-none">
      {/* Monokrom Siyah-Beyaz Tek M Basın Mührü */}
      <div
        className={`flex items-center justify-center border-2 font-masthead font-black tracking-tight transition-transform group-hover:scale-[1.03] ${
          compact ? "h-9 w-9 text-lg" : "h-12 w-12 text-2xl"
        } ${
          inverted
            ? "bg-white text-black border-white"
            : "bg-black text-white border-black dark:bg-white dark:text-black dark:border-white"
        }`}
      >
        M
      </div>

      {/* Klasik Siyah-Beyaz Gazete Masthead Yazısı */}
      <div className="flex flex-col leading-none">
        <div className="flex items-baseline space-x-1.5">
          <span
            className={`font-masthead font-black tracking-tight uppercase ${
              compact ? "text-lg" : "text-2xl sm:text-3xl"
            } ${inverted ? "text-white" : "text-black dark:text-white"}`}
          >
            {siteConfig.logoText}
          </span>
          <span
            className={`font-black tracking-wider uppercase px-1.5 py-0.5 ${
              compact ? "text-xs" : "text-base sm:text-xl"
            } ${
              inverted
                ? "bg-white text-black"
                : "bg-black text-white dark:bg-white dark:text-black"
            }`}
          >
            {siteConfig.logoSub}
          </span>
        </div>
        {!compact && (
          <span
            className={`text-[10px] font-bold tracking-[0.18em] uppercase mt-1 ${
              inverted ? "text-neutral-400" : "text-neutral-500 dark:text-neutral-400"
            }`}
          >
            {siteConfig.slogan}
          </span>
        )}
      </div>
    </Link>
  );
}
