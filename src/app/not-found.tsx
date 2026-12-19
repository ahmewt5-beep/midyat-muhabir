import Link from "next/link";
import { ArrowLeft, Newspaper } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[65vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-white dark:bg-[#121215] border-2 border-black dark:border-white p-8 sm:p-10 text-center space-y-5">
        <div className="inline-flex p-3 bg-black dark:bg-white text-white dark:text-black">
          <Newspaper className="h-7 w-7" />
        </div>
        <div className="space-y-2">
          <span className="text-xs font-black tracking-[0.25em] uppercase text-neutral-500">
            HATA 404
          </span>
          <h1 className="font-masthead text-2xl sm:text-3xl font-black text-black dark:text-white">
            Aradığınız Sayfa Bulunamadı
          </h1>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
            İstediğiniz haber, köşe yazısı veya sayfa yayından kaldırılmış ya da adresi değiştirilmiş
            olabilir.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-1.5 px-5 py-2.5 bg-black dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-wider hover:opacity-85 transition-opacity"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Ana Sayfaya Dön</span>
          </Link>
          <Link
            href="/haberler"
            className="w-full sm:w-auto px-5 py-2.5 border border-black dark:border-white text-black dark:text-white text-xs font-black uppercase tracking-wider hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
          >
            Son Dakika Haberleri
          </Link>
        </div>
      </div>
    </div>
  );
}
