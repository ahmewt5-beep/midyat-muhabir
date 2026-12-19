"use client";

import { useState } from "react";
import { Mail, CheckCircle2, ArrowRight } from "lucide-react";

interface NewsletterWidgetProps {
  variant?: "sidebar" | "footer";
}

export default function NewsletterWidget({ variant = "sidebar" }: NewsletterWidgetProps) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || loading) return;

    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, website }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setStatus({ ok: false, msg: data.error || "Kayıt tamamlanamadı." });
      } else {
        setStatus({
          ok: true,
          msg: data.message || "Sabah manşetleri bültenine kaydoldunuz.",
        });
        setEmail("");
      }
    } catch {
      setStatus({ ok: false, msg: "Bağlantı hatası." });
    } finally {
      setLoading(false);
    }
  };

  if (variant === "footer") {
    return (
      <div className="bg-neutral-950 border-b border-neutral-800 py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3 text-center md:text-left">
            <Mail className="h-5 w-5 text-white flex-shrink-0 hidden sm:block" />
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-white">
                SABAH MANŞETLERİ E-BÜLTEN
              </p>
              <p className="text-[11px] text-neutral-400">
                Midyat gündeminin özeti her sabah ücretsiz e-posta kutunuzda.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex items-center w-full md:w-auto gap-2">
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-posta adresiniz..."
              className="flex-1 md:w-64 px-3 py-2 text-xs bg-black border border-neutral-700 text-white placeholder-neutral-500 focus:outline-none focus:border-white"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-red-600 text-white hover:bg-red-700 text-xs font-black uppercase tracking-wider whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              {loading ? "..." : "Abone Ol"}
            </button>
          </form>
        </div>
        {status && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-2">
            <p
              className={`text-[11px] font-bold text-center md:text-right ${
                status.ok ? "text-white" : "text-neutral-400"
              }`}
            >
              {status.msg}
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <section className="bg-slate-950 text-white p-5 border-t-4 border-t-red-600 border border-slate-800 space-y-3">
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-2.5">
        <Mail className="h-4 w-4 text-red-500" />
        <h3 className="text-xs font-black uppercase tracking-[0.18em]">
          GÜNÜN ÖZETİ E-BÜLTEN
        </h3>
      </div>

      <p className="text-xs text-neutral-300 leading-relaxed">
        Midyat&apos;tan kritik manşetler, nöbetçi eczane listesi ve köşe yazıları her sabah
        e-postanızda.
      </p>

      {status?.ok ? (
        <div className="flex items-start space-x-2 p-3 bg-white text-black text-xs font-bold">
          <CheckCircle2 className="h-4 w-4 flex-shrink-0 mt-0.5" />
          <span>{status.msg}</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-2.5">
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="hidden"
            aria-hidden="true"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ornek@eposta.com"
            className="w-full px-3 py-2 text-xs bg-neutral-950 border border-neutral-700 text-white placeholder-neutral-500 focus:outline-none focus:border-white"
          />
          {status && !status.ok && (
            <p className="text-[11px] text-neutral-300 font-bold">{status.msg}</p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center space-x-1.5 py-2.5 bg-red-600 text-white hover:bg-red-700 text-xs font-black uppercase tracking-widest transition-colors cursor-pointer disabled:opacity-50"
          >
            <span>{loading ? "Kaydediliyor..." : "Ücretsiz Abone Ol"}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </form>
      )}
    </section>
  );
}
