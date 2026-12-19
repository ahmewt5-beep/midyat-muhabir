"use client";

import { useState, useEffect } from "react";
import { Bookmark } from "lucide-react";
import { isBookmarked, toggleBookmark, BOOKMARK_EVENT } from "@/lib/bookmarks";

interface BookmarkButtonProps {
  slug: string;
  title: string;
  category: string;
  imageUrl?: string;
  href: string;
  kind?: "news" | "column";
  compact?: boolean;
}

export default function BookmarkButton({
  slug,
  title,
  category,
  imageUrl,
  href,
  kind = "news",
  compact = false,
}: BookmarkButtonProps) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const sync = () => setSaved(isBookmarked(href));
    const frame = window.requestAnimationFrame(sync);
    window.addEventListener(BOOKMARK_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener(BOOKMARK_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [href]);

  const handleClick = () => {
    const nowSaved = toggleBookmark({ slug, title, category, imageUrl, href, kind });
    setSaved(nowSaved);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={saved}
      title={saved ? "Okuma Listesinden Çıkar" : "Daha Sonra Oku (Kaydet)"}
      className={`inline-flex items-center space-x-1.5 border text-xs font-black uppercase tracking-wider transition-colors cursor-pointer ${
        compact ? "px-2.5 py-1.5" : "px-3 py-1.5"
      } ${
        saved
          ? "bg-black text-white border-black dark:bg-white dark:text-black dark:border-white"
          : "bg-white dark:bg-neutral-950 text-neutral-800 dark:text-neutral-200 border-neutral-300 dark:border-neutral-700 hover:border-black dark:hover:border-white"
      }`}
    >
      <Bookmark className={`h-3.5 w-3.5 ${saved ? "fill-current" : ""}`} />
      <span>{saved ? "Kaydedildi" : "Kaydet"}</span>
    </button>
  );
}
