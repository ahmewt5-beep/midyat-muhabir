"use client";

import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[65vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-white dark:bg-[#121215] border-2 border-black dark:border-white p-8 text-center space-y-5">
        <div className="inline-flex p-3 bg-black dark:bg-white text-white dark:text-black">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <h2 className="font-masthead text-2xl font-black text-black dark:text-white">
            Beklenmeyen Bir Hata Oluştu
          </h2>
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            Sayfa yüklenirken geçici bir teknik aksaklık yaşandı. Lütfen tekrar deneyin.
          </p>
        </div>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center space-x-1.5 px-4 py-2 bg-black dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-wider cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Tekrar Dene</span>
          </button>
          <Link
            href="/"
            className="px-4 py-2 border border-black dark:border-white text-xs font-black uppercase tracking-wider"
          >
            Ana Sayfa
          </Link>
        </div>
      </div>
    </div>
  );
}
