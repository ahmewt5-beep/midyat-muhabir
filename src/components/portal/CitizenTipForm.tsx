"use client";

import { useState } from "react";
import { Send, CheckCircle2, AlertCircle, MapPin, Camera, ShieldCheck } from "lucide-react";

export default function CitizenTipForm() {
  const [senderName, setSenderName] = useState("");
  const [senderPhone, setSenderPhone] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [location, setLocation] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/tips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName,
          senderPhone,
          senderEmail,
          location,
          title,
          description,
          imageUrl,
          website,
        }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setErrorMsg(data.error || "İhbar gönderilemedi. Lütfen tekrar deneyin.");
      } else {
        setSuccessMsg(
          data.message ||
            "İhbarınız yazı işleri masasına güvenle ulaştı. Editörlerimiz teyit ederek yayına alacaktır."
        );
        setSenderName("");
        setSenderPhone("");
        setSenderEmail("");
        setLocation("");
        setTitle("");
        setDescription("");
        setImageUrl("");
      }
    } catch {
      setErrorMsg("Sunucuya bağlanılamadı. Lütfen internet bağlantınızı kontrol edin.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 p-6 sm:p-8 space-y-5"
    >
      {/* Görünmez Spam Tuzağı (Honeypot) */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="tip-website">Web sitesi</label>
        <input
          id="tip-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {successMsg && (
        <div className="flex items-start space-x-3 p-4 bg-black text-white dark:bg-white dark:text-black text-xs font-bold">
          <CheckCircle2 className="h-4 w-4 flex-shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-start space-x-3 p-4 border-2 border-black dark:border-white bg-neutral-100 dark:bg-neutral-900 text-xs font-bold text-black dark:text-white">
          <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-700 dark:text-neutral-300 mb-1.5">
            Adınız Soyadınız (veya Rumuz) *
          </label>
          <input
            type="text"
            required
            maxLength={100}
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            placeholder="Örn: Mehmet Demir"
            className="w-full px-3.5 py-2.5 text-sm bg-neutral-50 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white"
          />
        </div>

        <div>
          <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-700 dark:text-neutral-300 mb-1.5">
            Telefon (İsteğe Bağlı — Gizli Tutulur)
          </label>
          <input
            type="tel"
            maxLength={32}
            value={senderPhone}
            onChange={(e) => setSenderPhone(e.target.value)}
            placeholder="05XX XXX XX XX"
            className="w-full px-3.5 py-2.5 text-sm bg-neutral-50 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-700 dark:text-neutral-300 mb-1.5">
            E-Posta (İsteğe Bağlı)
          </label>
          <input
            type="email"
            maxLength={120}
            value={senderEmail}
            onChange={(e) => setSenderEmail(e.target.value)}
            placeholder="ornek@eposta.com"
            className="w-full px-3.5 py-2.5 text-sm bg-neutral-50 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white"
          />
        </div>

        <div>
          <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-700 dark:text-neutral-300 mb-1.5">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              Olay Yeri / Mahalle / Köy
            </span>
          </label>
          <input
            type="text"
            maxLength={120}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Örn: Estel, Cumhuriyet Bulvarı, Gelinkaya..."
            className="w-full px-3.5 py-2.5 text-sm bg-neutral-50 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-700 dark:text-neutral-300 mb-1.5">
          Haber / İhbar Başlığı *
        </label>
        <input
          type="text"
          required
          minLength={5}
          maxLength={200}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Kısa ve net bir başlık yazın..."
          className="w-full px-3.5 py-2.5 text-sm bg-neutral-50 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white"
        />
      </div>

      <div>
        <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-700 dark:text-neutral-300 mb-1.5">
          Olay Detayları *
        </label>
        <textarea
          required
          minLength={15}
          maxLength={4000}
          rows={6}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Ne zaman, nerede ve ne oldu? Mümkün olduğunca açık ve teyit edilebilir bilgi paylaşın..."
          className="w-full px-3.5 py-2.5 text-sm bg-neutral-50 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white"
        />
      </div>

      <div>
        <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-700 dark:text-neutral-300 mb-1.5">
          <span className="inline-flex items-center gap-1">
            <Camera className="h-3.5 w-3.5" />
            Fotoğraf / Video Bağlantısı (İsteğe Bağlı)
          </span>
        </label>
        <input
          type="url"
          maxLength={500}
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://... (fotoğraf veya video linki varsa)"
          className="w-full px-3.5 py-2.5 text-sm bg-neutral-50 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white"
        />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-neutral-200 dark:border-neutral-800">
        <p className="flex items-center space-x-2 text-[11px] text-neutral-500 dark:text-neutral-400">
          <ShieldCheck className="h-4 w-4 text-black dark:text-white flex-shrink-0" />
          <span>Kaynak gizliliği 5187 sayılı Basın Kanunu kapsamında korunur.</span>
        </p>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center space-x-2 px-6 py-3 bg-black dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-widest hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors disabled:opacity-50 cursor-pointer"
        >
          <Send className="h-4 w-4" />
          <span>{loading ? "Gönderiliyor..." : "İhbarı Yazı İşlerine Gönder"}</span>
        </button>
      </div>
    </form>
  );
}
