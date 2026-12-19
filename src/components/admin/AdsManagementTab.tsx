"use client";

import { useState } from "react";
import { Megaphone, Save, MousePointerClick } from "lucide-react";
import ImageUpload from "@/components/admin/ImageUpload";
import type { AdBannerWithClicks } from "@/lib/data";

interface AdsManagementTabProps {
  ads: AdBannerWithClicks[];
  onSaveAd: (ad: {
    id: string;
    title: string;
    imageUrl: string;
    targetUrl: string;
    isActive: boolean;
  }) => Promise<void>;
}

const PLACEMENT_LABELS: Record<string, string> = {
  HEADER_LEADERBOARD: "Üst Başlık Yanı (728×90)",
  MANSET_ALTI: "Manşet Altı Geniş Bant (970×90)",
  IN_ARTICLE: "Haber Detay İçi (728×90)",
  SIDEBAR_TOP: "Sağ Kenar Çubuğu Üst (300×250)",
  SIDEBAR_STICKY: "Sağ Kenar Çubuğu Sabit (300×500)",
};

export default function AdsManagementTab({ ads, onSaveAd }: AdsManagementTabProps) {
  const [drafts, setDrafts] = useState<
    Record<string, { title: string; imageUrl: string; targetUrl: string; isActive: boolean }>
  >({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const getDraft = (ad: AdBannerWithClicks) =>
    drafts[ad.id] || {
      title: ad.title,
      imageUrl: ad.imageUrl || "",
      targetUrl: ad.targetUrl || "/kunye#reklam",
      isActive: ad.isActive,
    };

  const updateDraft = (
    ad: AdBannerWithClicks,
    patch: Partial<{ title: string; imageUrl: string; targetUrl: string; isActive: boolean }>
  ) => {
    setDrafts((prev) => ({
      ...prev,
      [ad.id]: { ...getDraft(ad), ...patch },
    }));
  };

  const handleSave = async (ad: AdBannerWithClicks) => {
    const d = getDraft(ad);
    setSavingId(ad.id);
    try {
      await onSaveAd({ id: ad.id, ...d });
    } finally {
      setSavingId(null);
    }
  };

  const inputClass =
    "w-full px-3 py-2 text-xs bg-neutral-50 dark:bg-black border border-neutral-300 dark:border-neutral-700 text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white";

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-5 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Megaphone className="h-4 w-4 text-black dark:text-white" />
          <h2 className="text-sm font-black uppercase tracking-widest">
            REKLAM &amp; SPONSORLUK ALANLARI ({ads.length})
          </h2>
        </div>
        <span className="text-[11px] text-neutral-500 font-bold">
          Tüm değişiklikler anında sitede yayına girer.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {ads.map((ad) => {
          const d = getDraft(ad);
          return (
            <div
              key={ad.id}
              className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-neutral-200 dark:border-neutral-800">
                <div>
                  <span className="inline-block px-2 py-0.5 bg-black dark:bg-white text-white dark:text-black text-[10px] font-black uppercase tracking-wider">
                    {ad.placement}
                  </span>
                  <h3 className="text-sm font-black text-black dark:text-white mt-1.5">
                    {PLACEMENT_LABELS[ad.placement] || ad.placement}
                  </h3>
                  <span className="text-[11px] text-neutral-500">Ölçü: {ad.dimensions}</span>
                </div>

                <div className="text-right">
                  <div className="inline-flex items-center space-x-1 px-2.5 py-1 border border-neutral-300 dark:border-neutral-700 text-xs font-black">
                    <MousePointerClick className="h-3.5 w-3.5" />
                    <span>{ad.clicks.toLocaleString("tr-TR")} Tık</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                  Kampanya / Başlık
                </label>
                <input
                  type="text"
                  value={d.title}
                  onChange={(e) => updateDraft(ad, { title: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                  Hedef Link (https://... veya /kunye#reklam)
                </label>
                <input
                  type="text"
                  value={d.targetUrl}
                  onChange={(e) => updateDraft(ad, { targetUrl: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-500">
                  Banner Görsel URL (Boş bırakılırsa rezervasyon kutusu görünür)
                </label>
                <input
                  type="url"
                  value={d.imageUrl}
                  onChange={(e) => updateDraft(ad, { imageUrl: e.target.value })}
                  placeholder="https://..."
                  className={inputClass}
                />
                <ImageUpload
                  label="Banner Görseli Yükle"
                  value={d.imageUrl}
                  onChange={(val) => updateDraft(ad, { imageUrl: val })}
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-neutral-200 dark:border-neutral-800">
                <label className="flex items-center space-x-2 text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={d.isActive}
                    onChange={(e) => updateDraft(ad, { isActive: e.target.checked })}
                    className="h-4 w-4 accent-black dark:accent-white"
                  />
                  <span>Alan Aktif (Görünür)</span>
                </label>

                <button
                  type="button"
                  disabled={savingId === ad.id}
                  onClick={() => void handleSave(ad)}
                  className="inline-flex items-center space-x-1.5 px-4 py-2 bg-black dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-wider hover:opacity-85 disabled:opacity-50 cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{savingId === ad.id ? "Kaydediliyor..." : "Kaydet"}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
