"use client";

import Image from "next/image";
import { Inbox, MapPin, Phone, Mail, FilePlus2, Check, Archive, Trash2 } from "lucide-react";
import type { CitizenTipItem } from "@/lib/data";

interface TipsInboxTabProps {
  tips: CitizenTipItem[];
  onConvertToNews: (tip: CitizenTipItem) => void;
  onStatusChange: (id: string, status: string) => Promise<void>;
  onDelete: (id: string) => void;
}

const STATUS_LABELS: Record<string, string> = {
  NEW: "YENİ İHBAR",
  REVIEWED: "İNCELENDİ",
  PUBLISHED: "HABERLEŞTİRİLDİ",
  ARCHIVED: "ARŞİV",
};

export default function TipsInboxTab({
  tips,
  onConvertToNews,
  onStatusChange,
  onDelete,
}: TipsInboxTabProps) {
  return (
    <div className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6 space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800">
        <div className="flex items-center space-x-2">
          <Inbox className="h-4 w-4 text-black dark:text-white" />
          <h2 className="text-sm font-black uppercase tracking-widest">
            VATANDAŞ HABER İHBAR KUTUSU ({tips.length})
          </h2>
        </div>
        <span className="text-[11px] text-neutral-500 font-bold">
          Tek tıkla haber formuna aktarabilirsiniz.
        </span>
      </div>

      {tips.length === 0 ? (
        <div className="py-12 text-center text-xs text-neutral-500 font-bold">
          Henüz gelen vatandaş ihbarı bulunmuyor.
        </div>
      ) : (
        <div className="space-y-4">
          {tips.map((tip) => (
            <div
              key={tip.id}
              className="border border-neutral-200 dark:border-neutral-800 p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 text-[10px] font-black uppercase tracking-wider ${
                        tip.status === "NEW"
                          ? "bg-black dark:bg-white text-white dark:text-black"
                          : "border border-neutral-400 text-neutral-600 dark:text-neutral-300"
                      }`}
                    >
                      {STATUS_LABELS[tip.status] || tip.status}
                    </span>
                    <span className="text-[11px] text-neutral-500">
                      {new Date(tip.createdAt).toLocaleString("tr-TR")}
                    </span>
                  </div>
                  <h3 className="font-masthead text-base font-black text-black dark:text-white">
                    {tip.title}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onConvertToNews(tip)}
                    className="inline-flex items-center space-x-1 px-3 py-1.5 bg-black dark:bg-white text-white dark:text-black text-[11px] font-black uppercase tracking-wider hover:opacity-85 cursor-pointer"
                  >
                    <FilePlus2 className="h-3.5 w-3.5" />
                    <span>Habere Dönüştür</span>
                  </button>
                  {tip.status === "NEW" && (
                    <button
                      type="button"
                      onClick={() => void onStatusChange(tip.id, "REVIEWED")}
                      className="inline-flex items-center space-x-1 px-2.5 py-1.5 border border-neutral-300 dark:border-neutral-700 text-[11px] font-bold hover:border-black dark:hover:border-white cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>İncelendi</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void onStatusChange(tip.id, "ARCHIVED")}
                    className="p-1.5 border border-neutral-300 dark:border-neutral-700 text-neutral-500 hover:text-black dark:hover:text-white cursor-pointer"
                    title="Arşivle"
                  >
                    <Archive className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(tip.id)}
                    className="p-1.5 border border-neutral-300 dark:border-neutral-700 text-neutral-500 hover:text-black dark:hover:text-white cursor-pointer"
                    title="Sil"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 whitespace-pre-line leading-relaxed">
                {tip.description}
              </p>

              {tip.imageUrl && (
                <div className="relative h-44 w-72 max-w-full overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-neutral-900">
                  <Image
                    src={tip.imageUrl}
                    alt={tip.title}
                    fill
                    unoptimized
                    sizes="288px"
                    className="object-cover"
                  />
                </div>
              )}

              <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center gap-4 text-[11px] text-neutral-600 dark:text-neutral-400">
                <span className="font-black text-black dark:text-white">
                  Gönderen: {tip.senderName}
                </span>
                {tip.location && (
                  <span className="inline-flex items-center space-x-1">
                    <MapPin className="h-3 w-3" />
                    <span>{tip.location}</span>
                  </span>
                )}
                {tip.senderPhone && (
                  <span className="inline-flex items-center space-x-1">
                    <Phone className="h-3 w-3" />
                    <span>{tip.senderPhone}</span>
                  </span>
                )}
                {tip.senderEmail && (
                  <span className="inline-flex items-center space-x-1">
                    <Mail className="h-3 w-3" />
                    <span>{tip.senderEmail}</span>
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
