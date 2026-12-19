"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { User, Mail, KeyRound, AlertCircle } from "lucide-react";
import { siteConfig } from "@/lib/site-config";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, website }),
      });

      const data = (await res.json()) as { error?: string };

      if (!res.ok) {
        throw new Error(data.error || "Kayıt işlemi başarısız.");
      }

      router.push("/login?success=1");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Beklenmeyen bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white dark:bg-[#121215] border-2 border-black dark:border-white p-8 space-y-6">
        <div className="text-center space-y-2 pb-4 border-b border-neutral-200 dark:border-neutral-800">
          <div className="inline-flex h-12 w-12 items-center justify-center bg-black dark:bg-white text-white dark:text-black font-masthead font-black text-lg">
            MM
          </div>
          <h1 className="font-masthead text-2xl font-black text-black dark:text-white uppercase tracking-tight">
            Okuyucu Hesabı Oluştur
          </h1>
          <p className="text-xs text-neutral-500">
            {siteConfig.name} haberlerine ve köşe yazılarına yorum yapmak için üye olun.
          </p>
        </div>

        {error && (
          <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-500 text-black dark:text-white text-xs p-3 flex items-center space-x-2 font-bold">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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
          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
              Adınız Soyadınız
            </label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
              <input
                type="text"
                required
                placeholder="Ad Soyad"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-neutral-50 dark:bg-black border border-neutral-300 dark:border-neutral-700 text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
              E-Posta Adresi
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
              <input
                type="email"
                required
                placeholder="ornek@eposta.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-neutral-50 dark:bg-black border border-neutral-300 dark:border-neutral-700 text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
              Şifre
            </label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
              <input
                type="password"
                required
                minLength={8}
                placeholder="En az 8 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-neutral-50 dark:bg-black border border-neutral-300 dark:border-neutral-700 text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black dark:bg-white text-white dark:text-black font-black text-xs uppercase tracking-widest py-2.5 hover:opacity-85 disabled:opacity-50 transition-opacity cursor-pointer"
          >
            {loading ? "Hesap Oluşturuluyor..." : "Kayıt Ol"}
          </button>
        </form>

        <div className="border-t border-neutral-200 dark:border-neutral-800 pt-4 text-center text-xs text-neutral-500">
          Zaten hesabınız var mı?{" "}
          <Link href="/login" className="text-black dark:text-white font-black hover:underline">
            Giriş Yapın
          </Link>
        </div>
      </div>
    </div>
  );
}
