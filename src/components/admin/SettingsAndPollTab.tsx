"use client";

import { useState, useEffect } from "react";
import { BarChart3, Settings, Save, Plus } from "lucide-react";
import type { PollItem, SiteSettingsData } from "@/lib/data";

interface SettingsAndPollTabProps {
  activePoll: PollItem | null;
  settings: SiteSettingsData | null;
  onCreatePoll: (question: string, options: string[]) => Promise<void>;
  onSaveSettings: (next: SiteSettingsData) => Promise<void>;
}

export default function SettingsAndPollTab({
  activePoll,
  settings,
  onCreatePoll,
  onSaveSettings,
}: SettingsAndPollTabProps) {
  const [question, setQuestion] = useState("");
  const [optionsText, setOptionsText] = useState("");
  const [pollSaving, setPollSaving] = useState(false);

  const [form, setForm] = useState<SiteSettingsData | null>(settings);
  const [settingsSaving, setSettingsSaving] = useState(false);

  useEffect(() => {
    if (settings) {
      const frame = window.requestAnimationFrame(() => setForm(settings));
      return () => window.cancelAnimationFrame(frame);
    }
  }, [settings]);

  const handlePollSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const opts = optionsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!question.trim() || opts.length < 2) return;
    setPollSaving(true);
    try {
      await onCreatePoll(question.trim(), opts);
      setQuestion("");
      setOptionsText("");
    } finally {
      setPollSaving(false);
    }
  };

  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSettingsSaving(true);
    try {
      await onSaveSettings(form);
    } finally {
      setSettingsSaving(false);
    }
  };

  const inputClass =
    "w-full px-3 py-2 text-xs bg-neutral-50 dark:bg-black border border-neutral-300 dark:border-neutral-700 text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white";

  const totalVotes = activePoll?.options.reduce((sum, o) => sum + o.votes, 0) ?? 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* SOL: DİNAMİK SİTE AYARLARI & KÜNYE */}
      <div className="lg:col-span-7 bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6">
        <div className="flex items-center space-x-2 pb-3 mb-5 border-b border-neutral-200 dark:border-neutral-800">
          <Settings className="h-4 w-4 text-black dark:text-white" />
          <h2 className="text-sm font-black uppercase tracking-widest">
            KURUMSAL SİTE AYARLARI &amp; KÜNYE
          </h2>
        </div>

        {form ? (
          <form onSubmit={handleSettingsSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                  Gazete Adı
                </label>
                <input
                  type="text"
                  value={form.siteName}
                  onChange={(e) => setForm({ ...form, siteName: e.target.value })}
                  className={`${inputClass} font-bold`}
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                  Slogan
                </label>
                <input
                  type="text"
                  value={form.slogan}
                  onChange={(e) => setForm({ ...form, slogan: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                  Telefon
                </label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                  WhatsApp (905XXXXXXXXX)
                </label>
                <input
                  type="text"
                  value={form.whatsapp}
                  onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                  Kurumsal E-Posta
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                Basın Merkezi Adresi
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                  İmtiyaz Sahibi
                </label>
                <input
                  type="text"
                  value={form.imtiyazSahibi}
                  onChange={(e) => setForm({ ...form, imtiyazSahibi: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                  Genel Yayın Yönetmeni
                </label>
                <input
                  type="text"
                  value={form.genelYayinYonetmeni}
                  onChange={(e) => setForm({ ...form, genelYayinYonetmeni: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                  Yazı İşleri Müdürü
                </label>
                <input
                  type="text"
                  value={form.yaziIsleriMuduru}
                  onChange={(e) => setForm({ ...form, yaziIsleriMuduru: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                  Haber Müdürü
                </label>
                <input
                  type="text"
                  value={form.haberMuduru}
                  onChange={(e) => setForm({ ...form, haberMuduru: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                  Hukuk Danışmanı
                </label>
                <input
                  type="text"
                  value={form.hukukDanismani}
                  onChange={(e) => setForm({ ...form, hukukDanismani: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={settingsSaving}
              className="w-full py-2.5 bg-black dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-widest flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              <span>{settingsSaving ? "Kaydediliyor..." : "Site Ayarlarını ve Künyeyi Güncelle"}</span>
            </button>
          </form>
        ) : (
          <p className="text-xs text-neutral-500">Ayarlar yükleniyor...</p>
        )}
      </div>

      {/* SAĞ: GÜNÜN ANKETİ YÖNETİMİ */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6 space-y-4">
          <div className="flex items-center space-x-2 pb-3 border-b border-neutral-200 dark:border-neutral-800">
            <BarChart3 className="h-4 w-4 text-black dark:text-white" />
            <h2 className="text-sm font-black uppercase tracking-widest">YENİ ANKET BAŞLAT</h2>
          </div>

          <form onSubmit={handlePollSubmit} className="space-y-3">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                Anket Sorusu *
              </label>
              <input
                type="text"
                required
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Örn: Midyat'ta bu yılki kültür festivalinde..."
                className={`${inputClass} font-bold`}
              />
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                Seçenekler (Her satıra bir seçenek — En az 2, en fazla 6) *
              </label>
              <textarea
                rows={5}
                required
                value={optionsText}
                onChange={(e) => setOptionsText(e.target.value)}
                placeholder={"Seçenek 1\nSeçenek 2\nSeçenek 3"}
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              disabled={pollSaving}
              className="w-full py-2.5 bg-black dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-widest flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              <span>{pollSaving ? "Yayınlanıyor..." : "Aktif Anket Olarak Yayınla"}</span>
            </button>
          </form>
        </div>

        {activePoll && (
          <div className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6 space-y-3">
            <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-2">
              <span className="text-[11px] font-black uppercase tracking-widest">
                ŞU AN YAYINDAKİ ANKET
              </span>
              <span className="text-[11px] font-bold text-neutral-500">{totalVotes} Toplam Oy</span>
            </div>
            <p className="text-xs font-black text-black dark:text-white">{activePoll.question}</p>
            <div className="space-y-2">
              {activePoll.options.map((opt) => {
                const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
                return (
                  <div key={opt.id} className="text-xs">
                    <div className="flex justify-between mb-1">
                      <span className="text-neutral-700 dark:text-neutral-300">{opt.label}</span>
                      <span className="font-black">
                        {opt.votes} (%{pct})
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-neutral-200 dark:bg-neutral-800">
                      <div
                        className="h-full bg-black dark:bg-white"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
