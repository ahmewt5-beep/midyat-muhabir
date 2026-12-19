"use client";

import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { KeyRound, Mail, AlertCircle, ArrowRight, CheckCircle2 } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { sanitizeCallbackUrl } from "@/lib/security";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = sanitizeCallbackUrl(searchParams.get("callbackUrl"), "/admin");
  const registered = searchParams.get("success") === "1";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    setError("");

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError(res.error || "E-posta veya şifre hatalı.");
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch {
      setError("Giriş sırasında beklenmeyen bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white dark:bg-[#121215] border-2 border-black dark:border-white p-8 space-y-6">
        <div className="text-center space-y-2 pb-4 border-b border-neutral-200 dark:border-neutral-800">
          <div className="inline-flex h-12 w-12 items-center justify-center bg-black dark:bg-white text-white dark:text-black font-masthead font-black text-lg">
            MM
          </div>
          <h1 className="font-masthead text-2xl font-black text-black dark:text-white uppercase tracking-tight">
            {siteConfig.name}
          </h1>
          <p className="text-xs text-neutral-500">Yazı İşleri, Editör ve Okuyucu Girişi</p>
        </div>

        {registered && (
          <div className="bg-neutral-100 dark:bg-neutral-900 border border-black dark:border-white text-black dark:text-white text-xs p-3 flex items-center space-x-2 font-bold">
            <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
            <span>Hesabınız oluşturuldu. Şimdi giriş yapabilirsiniz.</span>
          </div>
        )}

        {error && (
          <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-500 text-black dark:text-white text-xs p-3 flex items-center space-x-2 font-bold">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
              E-Posta Adresi
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ornek@midyatmuhabir.com"
                autoComplete="email"
                required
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                required
                className="w-full pl-9 pr-3 py-2 text-xs bg-neutral-50 dark:bg-black border border-neutral-300 dark:border-neutral-700 text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-black dark:bg-white text-white dark:text-black font-black text-xs uppercase tracking-widest hover:opacity-85 disabled:opacity-50 transition-opacity flex items-center justify-center space-x-2 cursor-pointer"
          >
            <span>{loading ? "Giriş Yapılıyor..." : "Giriş Yap"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 text-center text-xs text-neutral-500">
          Okuyucu hesabınız yok mu?{" "}
          <Link href="/register" className="font-black text-black dark:text-white hover:underline">
            Kayıt Olun
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-xs">Yükleniyor...</div>}>
      <LoginForm />
    </Suspense>
  );
}
