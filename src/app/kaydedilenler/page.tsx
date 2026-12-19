"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Bookmark, Trash2, ArrowLeft, Clock } from "lucide-react";
import {
  readBookmarks,
  removeBookmark,
  clearBookmarks,
  BOOKMARK_EVENT,
  SavedReadingItem,
} from "@/lib/bookmarks";
import { formatTurkishDate } from "@/lib/time";

export default function SavedReadingListPage() {
  const [items, setItems] = useState<SavedReadingItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => {
      setItems(readBookmarks());
      setReady(true);
    };
    const frame = window.requestAnimationFrame(sync);
    window.addEventListener(BOOKMARK_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener(BOOKMARK_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const handleRemove = (href: string) => {
    setItems(removeBookmark(href));
  };

  const handleClearAll = () => {
    clearBookmarks();
    setItems([]);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      <div className="mb-5">
        <Link
          href="/"
          className="inline-flex items-center space-x-1.5 text-xs font-black uppercase tracking-wider text-neutral-500 hover:text-black dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Ana Sayfaya Dön</span>
        </Link>
      </div>

      <div className="border-t-4 border-b-2 border-black dark:border-white py-5 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-[11px] font-black uppercase tracking-[0.25em] text-neutral-500 mb-1.5">
            <Bookmark className="h-4 w-4 text-black dark:text-white" />
            <span>KİŞİSEL ARŞİVİNİZ</span>
          </div>
          <h1 className="font-masthead text-3xl sm:text-4xl font-black text-black dark:text-white">
            Okuma Listem
          </h1>
          <p className="mt-1.5 text-xs text-neutral-600 dark:text-neutral-400">
            Daha sonra okumak üzere kaydettiğiniz haberler ve köşe yazıları bu cihazda saklanır.
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={handleClearAll}
            className="inline-flex items-center space-x-1.5 px-3 py-2 border border-neutral-300 dark:border-neutral-700 text-xs font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-300 hover:border-black dark:hover:border-white hover:text-black dark:hover:text-white cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Listeyi Temizle ({items.length})</span>
          </button>
        )}
      </div>

      {!ready ? (
        <div className="p-12 text-center text-xs font-bold text-neutral-500">Yükleniyor...</div>
      ) : items.length === 0 ? (
        <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 p-12 text-center space-y-4">
          <Bookmark className="h-10 w-10 mx-auto text-neutral-400" />
          <p className="font-masthead text-lg font-black text-black dark:text-white">
            Henüz kayıtlı haber veya köşe yazınız yok.
          </p>
          <p className="text-xs text-neutral-500 max-w-md mx-auto">
            Herhangi bir haber veya köşe yazısının üstündeki &ldquo;Kaydet&rdquo; düğmesine
            tıklayarak kişisel okuma listenizi oluşturabilirsiniz.
          </p>
          <Link
            href="/haberler"
            className="inline-block px-5 py-2.5 bg-black dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-widest"
          >
            Güncel Haberlere Git
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-neutral-200 dark:divide-neutral-800 bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
          {items.map((item) => (
            <div
              key={item.href}
              className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-neutral-50 dark:hover:bg-neutral-900/50 transition-colors"
            >
              <Link href={item.href} className="flex items-center gap-4 flex-1 min-w-0 group">
                {item.imageUrl && (
                  <div className="relative w-24 h-16 flex-shrink-0 overflow-hidden bg-neutral-200 dark:bg-neutral-800 hidden sm:block">
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center space-x-2 text-[10px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                    <span className="px-1.5 py-0.5 bg-black text-white dark:bg-white dark:text-black">
                      {item.kind === "column" ? "KÖŞE YAZISI" : item.category}
                    </span>
                    <span className="inline-flex items-center space-x-1">
                      <Clock className="h-3 w-3" />
                      <span>{formatTurkishDate(item.savedAt)}</span>
                    </span>
                  </div>
                  <h2 className="font-masthead text-base font-black text-black dark:text-white group-hover:underline truncate">
                    {item.title}
                  </h2>
                </div>
              </Link>

              <button
                type="button"
                onClick={() => handleRemove(item.href)}
                title="Listeden Çıkar"
                aria-label="Listeden Çıkar"
                className="p-2 text-neutral-400 hover:text-black dark:hover:text-white border border-transparent hover:border-neutral-300 dark:hover:border-neutral-700 cursor-pointer flex-shrink-0"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
