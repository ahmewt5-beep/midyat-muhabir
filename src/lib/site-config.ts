// src/lib/site-config.ts
// Midyat Muhabir Gazetesi Merkezi Yapılandırma Dosyası (Siyah-Beyaz Kurumsal Kimlik)

export interface SiteCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
}

export interface SiteConfig {
  name: string;
  shortName: string;
  slogan: string;
  description: string;
  city: string;
  region: string;
  url: string;
  logoText: string;
  logoSub: string;
  themeColor: string;
  contact: {
    email: string;
    phone: string;
    whatsapp: string;
    address: string;
  };
  masthead: {
    imtiyazSahibi: string;
    genelYayinYonetmeni: string;
    yaziIsleriMuduru: string;
    haberMuduru: string;
    hukukDanismani: string;
    yazilimBilisim: string;
    yerSaglayici: string;
    baskiMerkezi: string;
  };
  social: {
    twitter: string;
    facebook: string;
    instagram: string;
    youtube: string;
    telegram: string;
  };
  categories: SiteCategory[];
}

export const siteConfig: SiteConfig = {
  name: "Midyat Muhabir",
  shortName: "Midyat Muhabir",
  slogan: "Midyat'ın Bağımsız, İlkeli ve Tarafsız Sesi",
  description:
    "Midyat, Mardin ve bölgeden son dakika haberleri, asayiş, yerel gelişmeler, taziye ilanları, nöbetçi eczaneler, köşe yazıları ve tarafsız analizler.",
  city: "Midyat / Mardin",
  region: "Mardin & Güneydoğu Anadolu",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://midyatmuhabir.com",
  logoText: "MİDYAT",
  logoSub: "MUHABİR",
  themeColor: "#0a0a0a", // Siyah-Beyaz Kurumsal Basın Teması
  contact: {
    email: "haber@midyatmuhabir.com",
    phone: "+90 (482) 462 10 20",
    whatsapp: "905000000000",
    address: "Cumhuriyet Bulvarı Hükümet Konağı Karşısı Basın Merkezi No: 8, Midyat / Mardin",
  },
  masthead: {
    imtiyazSahibi: "Midyat Muhabir Gazetecilik ve Medya Yayıncılık",
    genelYayinYonetmeni: "Yazı İşleri Masası",
    yaziIsleriMuduru: "Haber Editörlüğü",
    haberMuduru: "İstihbarat ve Muhabir Masası",
    hukukDanismani: "Basın Hukuku Danışmanlığı",
    yazilimBilisim: "Midyat Muhabir Dijital Sistemleri",
    yerSaglayici: "Bulut Sunucu & Supabase Altyapısı",
    baskiMerkezi: "Midyat Dijital Basın Yayın",
  },
  social: {
    twitter: "https://x.com",
    facebook: "https://facebook.com",
    instagram: "https://instagram.com",
    youtube: "https://youtube.com",
    telegram: "https://t.me",
  },
  categories: [
    { id: "gundem", name: "Gündem", slug: "gundem", description: "Midyat ve Türkiye gündeminden sıcak gelişmeler" },
    { id: "yerel", name: "Midyat & Yerel", slug: "yerel", description: "Midyat Belediyesi, köyler, kaymakamlık ve ilçe haberleri" },
    { id: "asayis", name: "Asayiş", slug: "asayis", description: "Emniyet, jandarma, adliye ve güvenlik bülteni" },
    { id: "siyaset", name: "Siyaset", slug: "siyaset", description: "Bölge siyaseti, parti açıklamaları ve meclis kararları" },
    { id: "ekonomi", name: "Ekonomi", slug: "ekonomi", description: "Gümüş telkari, tarım, ticaret, altın ve piyasa haberleri" },
    { id: "kultur-sanat", name: "Kültür & Sanat", slug: "kultur-sanat", description: "Tarihi konaklar, manastırlar, sergiler ve festivaller" },
    { id: "spor", name: "Spor", slug: "spor", description: "Midyat Belediyespor, yerel ligler ve spor dünyası" },
    { id: "egitim", name: "Eğitim", slug: "egitim", description: "Midyat okulları, MEB duyuruları ve sınav haberleri" },
    { id: "dunya", name: "Dünya", slug: "dunya", description: "Uluslararası gelişmeler ve dış haberler" },
    { id: "magazin", name: "Yaşam", slug: "magazin", description: "Kültür, yaşam öyküleri ve aktüalite" },
  ],
};

export function findCategoryByNameOrSlug(value: string): SiteCategory {
  const normalized = value.trim().toLowerCase();
  return (
    siteConfig.categories.find(
      (c) => c.slug === normalized || c.name.toLowerCase() === normalized
    ) || siteConfig.categories[0]
  );
}

export interface CategoryColorTheme {
  badge: string;
  bar: string;
  border: string;
  text: string;
}

const CATEGORY_COLORS: Record<string, CategoryColorTheme> = {
  gundem: {
    badge: "bg-red-600 text-white",
    bar: "bg-red-600",
    border: "border-red-600",
    text: "text-red-600 dark:text-red-400",
  },
  yerel: {
    badge: "bg-amber-700 text-white",
    bar: "bg-amber-600",
    border: "border-amber-600",
    text: "text-amber-700 dark:text-amber-400",
  },
  asayis: {
    badge: "bg-slate-800 text-white",
    bar: "bg-slate-700",
    border: "border-slate-700",
    text: "text-slate-700 dark:text-slate-300",
  },
  siyaset: {
    badge: "bg-indigo-700 text-white",
    bar: "bg-indigo-600",
    border: "border-indigo-600",
    text: "text-indigo-700 dark:text-indigo-400",
  },
  ekonomi: {
    badge: "bg-emerald-700 text-white",
    bar: "bg-emerald-600",
    border: "border-emerald-600",
    text: "text-emerald-700 dark:text-emerald-400",
  },
  "kultur-sanat": {
    badge: "bg-rose-700 text-white",
    bar: "bg-rose-600",
    border: "border-rose-600",
    text: "text-rose-700 dark:text-rose-400",
  },
  spor: {
    badge: "bg-green-700 text-white",
    bar: "bg-green-600",
    border: "border-green-600",
    text: "text-green-700 dark:text-green-400",
  },
  egitim: {
    badge: "bg-blue-700 text-white",
    bar: "bg-blue-600",
    border: "border-blue-600",
    text: "text-blue-700 dark:text-blue-400",
  },
  dunya: {
    badge: "bg-sky-700 text-white",
    bar: "bg-sky-600",
    border: "border-sky-600",
    text: "text-sky-700 dark:text-sky-400",
  },
  magazin: {
    badge: "bg-purple-700 text-white",
    bar: "bg-purple-600",
    border: "border-purple-600",
    text: "text-purple-700 dark:text-purple-400",
  },
};

export function getCategoryColor(slugOrName: string): CategoryColorTheme {
  const cat = findCategoryByNameOrSlug(slugOrName);
  return CATEGORY_COLORS[cat.slug] || CATEGORY_COLORS.gundem;
}
