"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  Menu,
  X,
  User,
  LogOut,
  ChevronDown,
  Sun,
  Moon,
  Search,
  ShieldCheck,
  Bookmark,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { siteConfig } from "@/lib/site-config";
import type { AdBannerItem } from "@/lib/mock-data";
import { readBookmarks, BOOKMARK_EVENT } from "@/lib/bookmarks";
import TopInfoBar from "./TopInfoBar";
import BrandLogo from "./BrandLogo";
import AdBannerClient from "@/components/ads/AdBannerClient";

interface HeaderProps {
  headerAd?: AdBannerItem | null;
}

export default function Header({ headerAd = null }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const { theme, toggleTheme } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [savedCount, setSavedCount] = useState(0);

  useEffect(() => {
    const sync = () => setSavedCount(readBookmarks().length);
    const frame = window.requestAnimationFrame(sync);
    window.addEventListener(BOOKMARK_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener(BOOKMARK_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const isEditorial = session?.user?.role === "ADMIN" || session?.user?.role === "EDITOR";

  const navigation = [
    { name: "ANA SAYFA", href: "/" },
    ...siteConfig.categories.slice(0, 8).map((c) => ({
      name: c.name.toUpperCase(),
      href: `/kategori/${c.slug}`,
    })),
    { name: "YAZARLAR", href: "/yazarlar" },
    { name: "GALERİ", href: "/galeri" },
    { name: "VİDEO", href: "/video" },
  ];

  const isActive = (path: string) => {
    if (path === "/") return pathname === "/";
    return pathname.startsWith(path);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    router.push(`/haberler?search=${encodeURIComponent(trimmed)}`);
  };

  return (
    <header className="w-full flex flex-col bg-white dark:bg-[#09090b] border-b border-neutral-200 dark:border-neutral-800">
      {/* 1. ÜST BİLGİ BANDI (Tarih, Midyat Canlı Hava Durumu, Canlı Döviz) */}
      <TopInfoBar />

      {/* 2. GAZETE MASTHEAD: SİYAH-BEYAZ LOGO + 728x90 LEADERBOARD */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-4 border-b border-neutral-200 dark:border-neutral-800">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <BrandLogo />

          <div className="hidden lg:block">
            <AdBannerClient ad={headerAd} placement="HEADER_LEADERBOARD" className="my-0" />
          </div>
        </div>
      </div>

      {/* 3. ANA KATEGORİ NAVİGASYONU (Siyah Bant Üstünde Keskin Beyaz Tipografi) */}
      <div className="sticky top-0 z-40 bg-black text-white shadow-sm border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-12">
            {/* Masaüstü Menü */}
            <nav
              className="hidden lg:flex items-center space-x-0.5 overflow-x-auto scrollbar-none"
              aria-label="Ana Haber Kategorileri"
            >
              {navigation.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-2.5 py-1.5 text-[11px] font-black tracking-wider transition-colors whitespace-nowrap ${
                      active
                        ? "bg-white text-black"
                        : "text-neutral-300 hover:text-white hover:bg-neutral-900"
                    }`}
                  >
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            {/* Mobil Menü Butonu */}
            <div className="flex lg:hidden items-center space-x-2">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="p-1.5 text-neutral-200 hover:text-white"
                aria-label="Kategorileri Aç"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
              <span className="text-xs font-black tracking-widest uppercase">KATEGORİLER</span>
            </div>

            {/* Sağ Araçlar (Arama, Okuma Listesi, Tema, Giriş/Panel) */}
            <div className="flex items-center space-x-1.5">
              <button
                type="button"
                onClick={() => setSearchOpen((v) => !v)}
                className="p-2 text-neutral-300 hover:text-white hover:bg-neutral-900 transition-colors cursor-pointer"
                title="Haber Ara"
                aria-label="Haber Ara"
              >
                <Search className="h-4 w-4" />
              </button>

              <Link
                href="/kaydedilenler"
                className="relative p-2 text-neutral-300 hover:text-white hover:bg-neutral-900 transition-colors"
                title="Okuma Listem"
                aria-label="Okuma Listem"
              >
                <Bookmark className="h-4 w-4" />
                {savedCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 bg-white text-black text-[9px] font-black flex items-center justify-center">
                    {savedCount > 99 ? "99+" : savedCount}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={toggleTheme}
                className="p-2 text-neutral-300 hover:text-white hover:bg-neutral-900 transition-colors cursor-pointer"
                title={theme === "dark" ? "Aydınlık Tema" : "Karanlık Tema"}
                aria-label="Tema Değiştir"
              >
                {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              {session ? (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setUserDropdownOpen((v) => !v)}
                    className="flex items-center space-x-1.5 px-2.5 py-1.5 text-xs font-bold bg-neutral-900 border border-neutral-700 text-white hover:bg-neutral-800 transition-colors cursor-pointer"
                  >
                    <User className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline max-w-[120px] truncate">
                      {session.user?.name || "Hesap"}
                    </span>
                    <ChevronDown className="h-3 w-3" />
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 shadow-lg py-1 text-neutral-900 dark:text-white z-50">
                      {isEditorial && (
                        <Link
                          href="/admin"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center space-x-2 px-4 py-2.5 text-xs font-black hover:bg-neutral-100 dark:hover:bg-neutral-800"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          <span>Yazı İşleri Paneli</span>
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => signOut({ callbackUrl: "/" })}
                        className="w-full text-left flex items-center space-x-2 px-4 py-2.5 text-xs font-bold text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Çıkış Yap</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href="/login"
                  className="flex items-center space-x-1.5 px-3 py-1.5 bg-white text-black hover:bg-neutral-200 text-xs font-black tracking-wider transition-colors"
                >
                  <User className="h-3.5 w-3.5" />
                  <span>GİRİŞ</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Açılır Arama Çubuğu */}
      {searchOpen && (
        <div className="bg-neutral-100 dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 py-3 px-4">
          <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto flex items-center space-x-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Haber başlığı, yazar, kategori veya etiket arayın..."
              className="flex-1 px-3 py-2 text-xs bg-white dark:bg-black border border-neutral-300 dark:border-neutral-700 text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white"
              autoFocus
            />
            <button
              type="submit"
              className="px-5 py-2 bg-black dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-wider cursor-pointer"
            >
              Ara
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="p-2 text-neutral-500 hover:text-black dark:hover:text-white"
              aria-label="Aramayı Kapat"
            >
              <X className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobil Menü */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-black text-white px-4 py-4 space-y-3 border-t border-neutral-800">
          <div className="grid grid-cols-2 gap-1.5">
            {siteConfig.categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/kategori/${cat.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2 text-xs font-bold border transition-colors ${
                  isActive(`/kategori/${cat.slug}`)
                    ? "bg-white text-black border-white"
                    : "bg-neutral-950 text-neutral-200 border-neutral-800"
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>

          <div className="pt-3 border-t border-neutral-800 grid grid-cols-2 gap-1.5 text-xs font-bold">
            <Link
              href="/yazarlar"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 bg-neutral-900 text-white"
            >
              Köşe Yazarları
            </Link>
            <Link
              href="/galeri"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 bg-neutral-900 text-white"
            >
              Foto Galeri
            </Link>
            <Link
              href="/video"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 bg-neutral-900 text-white"
            >
              Video Haber
            </Link>
            <Link
              href="/ecza"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 bg-neutral-900 text-white"
            >
              Nöbetçi Eczaneler
            </Link>
            <Link
              href="/taziyeler"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 bg-neutral-900 text-white"
            >
              Taziye İlanları
            </Link>
            <Link
              href="/rehber"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 bg-neutral-900 text-white"
            >
              Midyat Gezi Rehberi
            </Link>
            <Link
              href="/ihbar"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 bg-white text-black font-black text-center"
            >
              Haber İhbar Hattı
            </Link>
            <Link
              href="/kaydedilenler"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 bg-neutral-900 text-white text-center"
            >
              Okuma Listem ({savedCount})
            </Link>
            <Link
              href="/kunye"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 bg-neutral-900 text-neutral-300 col-span-2 text-center"
            >
              Resmi Gazete Künyesi
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
