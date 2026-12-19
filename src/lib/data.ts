// src/lib/data.ts
// Merkezi Veri Erişim Katmanı:
// 1) DATABASE_URL varsa doğrudan Prisma (PostgreSQL)
// 2) Yoksa NEXT_PUBLIC_SUPABASE_URL ile canlı Supabase REST API
// 3) Ağ çevrimdışıysa yedek mock-data

import { prisma, hasDatabaseUrl } from "@/lib/prisma";
import { supabaseSelect, isSupabasePublicConfigured } from "@/lib/supabase-rest";
import { siteConfig } from "@/lib/site-config";
import {
  NewsItem,
  HeadlineType,
  Columnist,
  ColumnArticleItem,
  PhotoGalleryItem,
  VideoNewsItem,
  CondolenceItem,
  PharmacyItem,
  TouristPlaceItem,
  AdBannerItem,
  AdPlacement,
  CommentItem,
  mockAllNews,
  mockColumnists,
  mockPhotoGalleries,
  mockVideoNews,
  mockCondolences,
  mockPharmacies,
  mockTouristPlaces,
  mockAdBanners,
} from "@/lib/mock-data";

interface SupabaseNewsRow {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  image_url: string;
  category: string;
  category_slug: string;
  headline_type: HeadlineType;
  display_order: number;
  agency: string;
  author_name: string;
  tags: string[];
  views: number;
  is_published: boolean;
  published_at: string;
  updated_at: string;
}

interface SupabaseColumnistRow {
  id: string;
  name: string;
  slug: string;
  column_name: string;
  role_title: string;
  avatar_url: string;
  bio: string;
  email: string | null;
  columns?: SupabaseColumnRow[];
}

interface SupabaseColumnRow {
  id: string;
  columnist_id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  views: number;
  published_at: string;
  columnists?: SupabaseColumnistRow;
}

interface SupabaseGalleryRow {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  cover_image: string;
  category: string;
  views: number;
  created_at: string;
  gallery_photos?: { id: string; image_url: string; caption: string; sort_order: number }[];
}

interface SupabaseVideoRow {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  thumbnail_url: string;
  video_url: string;
  duration: string;
  category: string;
  views: number;
  created_at: string;
}

interface SupabaseCondolenceRow {
  id: string;
  deceased_name: string;
  date_of_death: string;
  funeral_time: string | null;
  funeral_address: string;
  condolence_address: string;
  contact_name: string;
  contact_phone: string;
  notes: string | null;
}

interface SupabasePharmacyRow {
  id: string;
  name: string;
  address: string;
  phone: string;
  latitude: number | null;
  longitude: number | null;
  is_duty: boolean;
  duty_date: string;
}

interface SupabaseTouristRow {
  id: string;
  name: string;
  slug: string;
  history: string;
  description: string;
  opening_hours: string | null;
  admission_fee: string | null;
  address: string;
  latitude: number;
  longitude: number;
  images: string[];
  category: string;
}

interface SupabaseAdRow {
  id: string;
  title: string;
  placement: AdPlacement;
  image_url: string;
  target_url: string;
  alt_text: string;
  dimensions: string;
  is_active: boolean;
}

interface SupabaseCommentRow {
  id: string;
  news_id: string | null;
  column_id: string | null;
  author_name: string;
  content: string;
  created_at: string;
}

function mapSupabaseNews(row: SupabaseNewsRow): NewsItem {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    summary: row.summary,
    content: row.content,
    imageUrl: row.image_url,
    category: row.category,
    categorySlug: row.category_slug,
    tags: Array.isArray(row.tags) ? row.tags : [],
    headlineType: row.headline_type,
    order: row.display_order ?? 0,
    agency: row.agency || "Özel Haber",
    author: { name: row.author_name || "Midyat Muhabir Masası" },
    views: row.views ?? 0,
    isPublished: row.is_published,
    createdAt: row.published_at,
    updatedAt: row.updated_at,
  };
}

export async function getPublishedNews(filters?: {
  headlineType?: HeadlineType;
  categorySlug?: string;
  search?: string;
  limit?: number;
  includeUnpublished?: boolean;
}): Promise<NewsItem[]> {
  let items: NewsItem[] | null = null;

  if (prisma && hasDatabaseUrl) {
    try {
      const rows = await prisma.news.findMany({
        where: {
          ...(filters?.includeUnpublished ? {} : { isPublished: true }),
          ...(filters?.headlineType ? { headlineType: filters.headlineType } : {}),
          ...(filters?.categorySlug ? { categorySlug: filters.categorySlug } : {}),
        },
        orderBy: [{ displayOrder: "asc" }, { publishedAt: "desc" }],
        take: filters?.limit ?? 100,
      });

      items = rows.map((r) => ({
        id: r.id,
        title: r.title,
        slug: r.slug,
        summary: r.summary,
        content: r.content,
        imageUrl: r.imageUrl,
        category: r.category,
        categorySlug: r.categorySlug,
        tags: r.tags,
        headlineType: r.headlineType as HeadlineType,
        order: r.displayOrder,
        agency: r.agency,
        author: { name: r.authorName },
        views: r.views,
        isPublished: r.isPublished,
        createdAt: r.publishedAt.toISOString(),
        updatedAt: r.updatedAt.toISOString(),
      }));
    } catch {
      items = null;
    }
  }

  if (!items && isSupabasePublicConfigured()) {
    const params = ["select=*", "order=display_order.asc,published_at.desc"];
    if (!filters?.includeUnpublished) params.push("is_published=eq.true");
    if (filters?.headlineType) params.push(`headline_type=eq.${encodeURIComponent(filters.headlineType)}`);
    if (filters?.categorySlug) params.push(`category_slug=eq.${encodeURIComponent(filters.categorySlug)}`);
    if (filters?.limit) params.push(`limit=${filters.limit}`);

    const rows = await supabaseSelect<SupabaseNewsRow>("news", params.join("&"), {
      revalidate: 60,
      useServiceRole: Boolean(filters?.includeUnpublished),
    });

    if (rows) {
      items = rows.map(mapSupabaseNews);
    }
  }

  if (!items) {
    items = [...mockAllNews];
    if (filters?.headlineType) {
      items = items.filter((n) => n.headlineType === filters.headlineType);
    }
    if (filters?.categorySlug) {
      items = items.filter((n) => n.categorySlug === filters.categorySlug);
    }
  }

  if (filters?.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    items = items.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.summary.toLowerCase().includes(q) ||
        n.category.toLowerCase().includes(q) ||
        n.author.name.toLowerCase().includes(q) ||
        n.tags.some((t) => t.toLowerCase().includes(q))
    );
  }

  return filters?.limit ? items.slice(0, filters.limit) : items;
}

export async function getNewsBySlug(slug: string): Promise<NewsItem | null> {
  if (prisma && hasDatabaseUrl) {
    try {
      const r = await prisma.news.findUnique({ where: { slug } });
      if (r && r.isPublished) {
        return {
          id: r.id,
          title: r.title,
          slug: r.slug,
          summary: r.summary,
          content: r.content,
          imageUrl: r.imageUrl,
          category: r.category,
          categorySlug: r.categorySlug,
          tags: r.tags,
          headlineType: r.headlineType as HeadlineType,
          order: r.displayOrder,
          agency: r.agency,
          author: { name: r.authorName },
          views: r.views,
          isPublished: r.isPublished,
          createdAt: r.publishedAt.toISOString(),
          updatedAt: r.updatedAt.toISOString(),
        };
      }
      return null;
    } catch {
      // fall through
    }
  }

  if (isSupabasePublicConfigured()) {
    const rows = await supabaseSelect<SupabaseNewsRow>(
      "news",
      `select=*&slug=eq.${encodeURIComponent(slug)}&is_published=eq.true&limit=1`,
      { revalidate: 60 }
    );
    if (rows) {
      return rows[0] ? mapSupabaseNews(rows[0]) : null;
    }
  }

  return mockAllNews.find((n) => n.slug === slug) || null;
}

export async function getColumnistsWithColumns(): Promise<Columnist[]> {
  if (prisma && hasDatabaseUrl) {
    try {
      const rows = await prisma.columnist.findMany({
        where: { isActive: true },
        include: {
          columns: {
            where: { isPublished: true },
            orderBy: { publishedAt: "desc" },
          },
        },
        orderBy: { createdAt: "asc" },
      });

      return rows
        .filter((c) => c.columns.length > 0)
        .map((c) => {
          const cols: ColumnArticleItem[] = c.columns.map((col) => ({
            id: col.id,
            columnistId: col.columnistId,
            title: col.title,
            slug: col.slug,
            summary: col.summary,
            content: col.content,
            createdAt: col.publishedAt.toISOString(),
            views: col.views,
          }));
          return {
            id: c.id,
            name: c.name,
            slug: c.slug,
            title: c.columnName,
            newspaperRole: c.roleTitle,
            avatarUrl: c.avatarUrl,
            bio: c.bio,
            email: c.email || undefined,
            latestColumn: cols[0],
            columns: cols,
          };
        });
    } catch {
      // fall through
    }
  }

  if (isSupabasePublicConfigured()) {
    const rows = await supabaseSelect<SupabaseColumnistRow>(
      "columnists",
      "select=*,columns(*)&is_active=eq.true&order=created_at.asc",
      { revalidate: 60 }
    );
    if (rows) {
      const mapped = rows
        .map((c): Columnist | null => {
          const cols: ColumnArticleItem[] = (c.columns || [])
            .sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime())
            .map((col) => ({
              id: col.id,
              columnistId: col.columnist_id,
              title: col.title,
              slug: col.slug,
              summary: col.summary,
              content: col.content,
              createdAt: col.published_at,
              views: col.views,
            }));
          if (cols.length === 0) return null;
          return {
            id: c.id,
            name: c.name,
            slug: c.slug,
            title: c.column_name,
            newspaperRole: c.role_title,
            avatarUrl: c.avatar_url,
            bio: c.bio,
            email: c.email || undefined,
            latestColumn: cols[0],
            columns: cols,
          };
        })
        .filter((x): x is Columnist => x !== null);

      if (mapped.length > 0) return mapped;
    }
  }

  return mockColumnists;
}

export async function getColumnistBySlug(slug: string): Promise<Columnist | null> {
  const all = await getColumnistsWithColumns();
  return all.find((c) => c.slug === slug) || null;
}

export async function getColumnBySlug(
  slug: string
): Promise<{ column: ColumnArticleItem; author: Columnist } | null> {
  const all = await getColumnistsWithColumns();
  for (const author of all) {
    const found = author.columns.find((col) => col.slug === slug);
    if (found) {
      return { column: found, author };
    }
  }
  return null;
}

export async function getPhotoGalleries(): Promise<PhotoGalleryItem[]> {
  if (prisma && hasDatabaseUrl) {
    try {
      const rows = await prisma.photoGallery.findMany({
        where: { isPublished: true },
        include: { photos: { orderBy: { sortOrder: "asc" } } },
        orderBy: { createdAt: "desc" },
      });

      return rows.map((g) => ({
        id: g.id,
        title: g.title,
        slug: g.slug,
        description: g.description || undefined,
        coverImage: g.coverImage,
        category: g.category,
        itemCount: g.photos.length,
        views: g.views,
        createdAt: g.createdAt.toISOString(),
        photos: g.photos.map((p) => ({ id: p.id, url: p.imageUrl, caption: p.caption })),
      }));
    } catch {
      // fall through
    }
  }

  if (isSupabasePublicConfigured()) {
    const rows = await supabaseSelect<SupabaseGalleryRow>(
      "photo_galleries",
      "select=*,gallery_photos(*)&is_published=eq.true&order=created_at.desc",
      { revalidate: 60 }
    );
    if (rows && rows.length > 0) {
      return rows.map((g) => {
        const photos = (g.gallery_photos || [])
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((p) => ({ id: p.id, url: p.image_url, caption: p.caption }));
        return {
          id: g.id,
          title: g.title,
          slug: g.slug,
          description: g.description || undefined,
          coverImage: g.cover_image,
          category: g.category,
          itemCount: photos.length,
          views: g.views,
          createdAt: g.created_at,
          photos,
        };
      });
    }
  }

  return mockPhotoGalleries;
}

export async function getPhotoGalleryBySlug(slug: string): Promise<PhotoGalleryItem | null> {
  const all = await getPhotoGalleries();
  return all.find((g) => g.slug === slug) || null;
}

export async function getVideoNews(): Promise<VideoNewsItem[]> {
  if (prisma && hasDatabaseUrl) {
    try {
      const rows = await prisma.videoNews.findMany({
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
      });

      return rows.map((v) => ({
        id: v.id,
        title: v.title,
        slug: v.slug,
        summary: v.summary || undefined,
        thumbnailUrl: v.thumbnailUrl,
        videoUrl: v.videoUrl,
        duration: v.duration,
        category: v.category,
        views: v.views,
        createdAt: v.createdAt.toISOString(),
      }));
    } catch {
      // fall through
    }
  }

  if (isSupabasePublicConfigured()) {
    const rows = await supabaseSelect<SupabaseVideoRow>(
      "video_news",
      "select=*&is_published=eq.true&order=created_at.desc",
      { revalidate: 60 }
    );
    if (rows && rows.length > 0) {
      return rows.map((v) => ({
        id: v.id,
        title: v.title,
        slug: v.slug,
        summary: v.summary || undefined,
        thumbnailUrl: v.thumbnail_url,
        videoUrl: v.video_url,
        duration: v.duration,
        category: v.category,
        views: v.views,
        createdAt: v.created_at,
      }));
    }
  }

  return mockVideoNews;
}

export async function getVideoNewsBySlug(slug: string): Promise<VideoNewsItem | null> {
  const all = await getVideoNews();
  return all.find((v) => v.slug === slug) || null;
}

export async function getCondolences(limit = 50): Promise<CondolenceItem[]> {
  if (prisma && hasDatabaseUrl) {
    try {
      const rows = await prisma.condolence.findMany({
        orderBy: { dateOfDeath: "desc" },
        take: limit,
      });

      return rows.map((c) => ({
        id: c.id,
        deceasedName: c.deceasedName,
        dateOfDeath: c.dateOfDeath.toISOString(),
        funeralTime: c.funeralTime,
        funeralAddress: c.funeralAddress,
        condolenceAddress: c.condolenceAddress,
        contactName: c.contactName,
        contactPhone: c.contactPhone,
        notes: c.notes,
      }));
    } catch {
      // fall through
    }
  }

  if (isSupabasePublicConfigured()) {
    const rows = await supabaseSelect<SupabaseCondolenceRow>(
      "condolences",
      `select=*&order=date_of_death.desc&limit=${limit}`,
      { revalidate: 60 }
    );
    if (rows && rows.length > 0) {
      return rows.map((c) => ({
        id: c.id,
        deceasedName: c.deceased_name,
        dateOfDeath: c.date_of_death,
        funeralTime: c.funeral_time,
        funeralAddress: c.funeral_address,
        condolenceAddress: c.condolence_address,
        contactName: c.contact_name,
        contactPhone: c.contact_phone,
        notes: c.notes,
      }));
    }
  }

  return mockCondolences.slice(0, limit);
}

export async function getPharmacies(onlyDuty = true): Promise<PharmacyItem[]> {
  if (prisma && hasDatabaseUrl) {
    try {
      const rows = await prisma.pharmacy.findMany({
        where: onlyDuty ? { isDuty: true } : undefined,
        orderBy: { name: "asc" },
      });
      if (rows.length > 0) {
        return rows.map((p) => ({
          id: p.id,
          name: p.name,
          address: p.address,
          phone: p.phone,
          latitude: p.latitude,
          longitude: p.longitude,
          isDuty: p.isDuty,
          dutyDate: p.dutyDate.toISOString(),
        }));
      }
    } catch {
      // fall through
    }
  }

  if (isSupabasePublicConfigured()) {
    const qs = onlyDuty
      ? "select=*&is_duty=eq.true&order=name.asc"
      : "select=*&order=is_duty.desc,name.asc";
    const rows = await supabaseSelect<SupabasePharmacyRow>("pharmacies", qs, { revalidate: 300 });
    if (rows && rows.length > 0) {
      return rows.map((p) => ({
        id: p.id,
        name: p.name,
        address: p.address,
        phone: p.phone,
        latitude: p.latitude,
        longitude: p.longitude,
        isDuty: p.is_duty,
        dutyDate: p.duty_date,
      }));
    }
  }

  return onlyDuty ? mockPharmacies.filter((p) => p.isDuty) : mockPharmacies;
}

export async function getTouristPlaces(): Promise<TouristPlaceItem[]> {
  if (prisma && hasDatabaseUrl) {
    try {
      const rows = await prisma.touristPlace.findMany({
        orderBy: { name: "asc" },
      });
      if (rows.length > 0) {
        return rows.map((p) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          history: p.history,
          description: p.description,
          openingHours: p.openingHours,
          admissionFee: p.admissionFee,
          address: p.address,
          latitude: p.latitude,
          longitude: p.longitude,
          images: p.images,
          category: p.category,
        }));
      }
    } catch {
      // fall through
    }
  }

  if (isSupabasePublicConfigured()) {
    const rows = await supabaseSelect<SupabaseTouristRow>(
      "tourist_places",
      "select=*&order=name.asc",
      { revalidate: 3600 }
    );
    if (rows && rows.length > 0) {
      return rows.map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        history: p.history,
        description: p.description,
        openingHours: p.opening_hours,
        admissionFee: p.admission_fee,
        address: p.address,
        latitude: p.latitude,
        longitude: p.longitude,
        images: p.images,
        category: p.category,
      }));
    }
  }

  return mockTouristPlaces;
}

export async function getActiveAdBanner(placement: AdPlacement): Promise<AdBannerItem | null> {
  if (prisma && hasDatabaseUrl) {
    try {
      const ad = await prisma.adBanner.findFirst({
        where: { placement, isActive: true },
      });
      if (ad) {
        return {
          id: ad.id,
          title: ad.title,
          placement: ad.placement as AdPlacement,
          imageUrl: ad.imageUrl,
          targetUrl: ad.targetUrl,
          altText: ad.altText,
          dimensions: ad.dimensions,
          isActive: ad.isActive,
        };
      }
    } catch {
      // fall through
    }
  }

  if (isSupabasePublicConfigured()) {
    const rows = await supabaseSelect<SupabaseAdRow>(
      "ad_banners",
      `select=*&placement=eq.${encodeURIComponent(placement)}&is_active=eq.true&limit=1`,
      { revalidate: 300 }
    );
    if (rows && rows[0]) {
      const ad = rows[0];
      return {
        id: ad.id,
        title: ad.title,
        placement: ad.placement,
        imageUrl: ad.image_url,
        targetUrl: ad.target_url,
        altText: ad.alt_text,
        dimensions: ad.dimensions,
        isActive: ad.is_active,
      };
    }
  }

  return mockAdBanners.find((b) => b.placement === placement && b.isActive) || null;
}

export async function getApprovedComments(target: {
  newsId?: string;
  columnId?: string;
}): Promise<CommentItem[]> {
  if (prisma && hasDatabaseUrl) {
    try {
      const rows = await prisma.comment.findMany({
        where: {
          isApproved: true,
          ...(target.newsId ? { newsId: target.newsId } : {}),
          ...(target.columnId ? { columnId: target.columnId } : {}),
        },
        orderBy: { createdAt: "desc" },
      });

      return rows.map((c) => ({
        id: c.id,
        newsId: c.newsId,
        columnId: c.columnId,
        authorName: c.authorName,
        content: c.content,
        createdAt: c.createdAt.toISOString(),
      }));
    } catch {
      // fall through
    }
  }

  if (isSupabasePublicConfigured()) {
    const filter = target.newsId
      ? `news_id=eq.${encodeURIComponent(target.newsId)}`
      : target.columnId
      ? `column_id=eq.${encodeURIComponent(target.columnId)}`
      : "";
    if (!filter) return [];

    const rows = await supabaseSelect<SupabaseCommentRow>(
      "comments",
      `select=id,news_id,column_id,author_name,content,created_at&is_approved=eq.true&${filter}&order=created_at.desc`,
      { revalidate: 30 }
    );
    if (rows) {
      return rows.map((c) => ({
        id: c.id,
        newsId: c.news_id,
        columnId: c.column_id,
        authorName: c.author_name,
        content: c.content,
        createdAt: c.created_at,
      }));
    }
  }

  return [];
}


// -------------------------------------------------------------
// EK CMS & EDİTORYAL VERİ YARDIMCILARI (Ayarlar, Anket, Reklam, Etiket, İhbar, Moderasyon)
// -------------------------------------------------------------

export interface SiteSettingsData {
  siteName: string;
  slogan: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  imtiyazSahibi: string;
  genelYayinYonetmeni: string;
  yaziIsleriMuduru: string;
  haberMuduru: string;
  hukukDanismani: string;
}

export interface PollOptionItem {
  id: string;
  label: string;
  votes: number;
  sortOrder: number;
}

export interface PollItem {
  id: string;
  question: string;
  isActive: boolean;
  createdAt: string;
  options: PollOptionItem[];
}

export interface CitizenTipItem {
  id: string;
  senderName: string;
  senderPhone: string | null;
  senderEmail: string | null;
  location: string | null;
  title: string;
  description: string;
  imageUrl: string | null;
  status: string;
  createdAt: string;
}

export interface AdminCommentItem {
  id: string;
  newsId: string | null;
  columnId: string | null;
  authorName: string;
  authorEmail: string;
  content: string;
  isApproved: boolean;
  createdAt: string;
}

export interface AdBannerWithClicks extends AdBannerItem {
  clicks: number;
}

const DEFAULT_SETTINGS: SiteSettingsData = {
  siteName: siteConfig.name,
  slogan: siteConfig.slogan,
  phone: siteConfig.contact.phone,
  whatsapp: siteConfig.contact.whatsapp,
  email: siteConfig.contact.email,
  address: siteConfig.contact.address,
  imtiyazSahibi: siteConfig.masthead.imtiyazSahibi,
  genelYayinYonetmeni: siteConfig.masthead.genelYayinYonetmeni,
  yaziIsleriMuduru: siteConfig.masthead.yaziIsleriMuduru,
  haberMuduru: siteConfig.masthead.haberMuduru,
  hukukDanismani: siteConfig.masthead.hukukDanismani,
};

const DEFAULT_POLL: PollItem = {
  id: "poll_midyat_01",
  question: "Sizce Midyat'ta 2026 yılında en öncelikli yatırım hangi alanda yapılmalı?",
  isActive: true,
  createdAt: new Date().toISOString(),
  options: [
    { id: "popt_01", label: "Tarihi doku, restorasyon ve turizm altyapısı", votes: 148, sortOrder: 1 },
    { id: "popt_02", label: "Şehir içi ulaşım, otopark ve çevre yolu", votes: 192, sortOrder: 2 },
    { id: "popt_03", label: "Genç istihdamı ve teknoloji / eğitim merkezleri", votes: 134, sortOrder: 3 },
    { id: "popt_04", label: "Tarımsal sulama ve kırsal kalkınma destekleri", votes: 86, sortOrder: 4 },
  ],
};

interface SupabaseSiteSettingRow {
  site_name: string;
  slogan: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  imtiyaz_sahibi: string;
  genel_yayin_yonetmeni: string;
  yazi_isleri_muduru: string;
  haber_muduru: string;
  hukuk_danismani: string;
}

interface SupabasePollRow {
  id: string;
  question: string;
  is_active: boolean;
  created_at: string;
  poll_options?: { id: string; label: string; votes: number; sort_order: number }[];
}

interface SupabaseAdWithClicksRow extends SupabaseAdRow {
  clicks?: number;
}

export async function getSiteSettings(): Promise<SiteSettingsData> {
  if (prisma && hasDatabaseUrl) {
    try {
      const row = await prisma.siteSetting.findUnique({ where: { key: "default" } });
      if (row) {
        return {
          siteName: row.siteName,
          slogan: row.slogan,
          phone: row.phone,
          whatsapp: row.whatsapp,
          email: row.email,
          address: row.address,
          imtiyazSahibi: row.imtiyazSahibi,
          genelYayinYonetmeni: row.genelYayinYonetmeni,
          yaziIsleriMuduru: row.yaziIsleriMuduru,
          haberMuduru: row.haberMuduru,
          hukukDanismani: row.hukukDanismani,
        };
      }
    } catch {
      // fall through
    }
  }

  if (isSupabasePublicConfigured()) {
    const rows = await supabaseSelect<SupabaseSiteSettingRow>(
      "site_settings",
      "select=*&key=eq.default&limit=1",
      { revalidate: 120 }
    );
    if (rows && rows[0]) {
      const r = rows[0];
      return {
        siteName: r.site_name,
        slogan: r.slogan,
        phone: r.phone,
        whatsapp: r.whatsapp,
        email: r.email,
        address: r.address,
        imtiyazSahibi: r.imtiyaz_sahibi,
        genelYayinYonetmeni: r.genel_yayin_yonetmeni,
        yaziIsleriMuduru: r.yazi_isleri_muduru,
        haberMuduru: r.haber_muduru,
        hukukDanismani: r.hukuk_danismani,
      };
    }
  }

  return DEFAULT_SETTINGS;
}

export async function getActivePoll(): Promise<PollItem | null> {
  if (prisma && hasDatabaseUrl) {
    try {
      const row = await prisma.poll.findFirst({
        where: { isActive: true },
        include: { options: { orderBy: { sortOrder: "asc" } } },
        orderBy: { createdAt: "desc" },
      });
      if (row) {
        return {
          id: row.id,
          question: row.question,
          isActive: row.isActive,
          createdAt: row.createdAt.toISOString(),
          options: row.options.map((o) => ({
            id: o.id,
            label: o.label,
            votes: o.votes,
            sortOrder: o.sortOrder,
          })),
        };
      }
    } catch {
      // fall through
    }
  }

  if (isSupabasePublicConfigured()) {
    const rows = await supabaseSelect<SupabasePollRow>(
      "polls",
      "select=*,poll_options(*)&is_active=eq.true&order=created_at.desc&limit=1",
      { revalidate: 60 }
    );
    if (rows && rows[0]) {
      const p = rows[0];
      return {
        id: p.id,
        question: p.question,
        isActive: p.is_active,
        createdAt: p.created_at,
        options: (p.poll_options || [])
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((o) => ({
            id: o.id,
            label: o.label,
            votes: o.votes,
            sortOrder: o.sort_order,
          })),
      };
    }
  }

  return DEFAULT_POLL;
}

export async function getAllAdBanners(): Promise<AdBannerWithClicks[]> {
  if (prisma && hasDatabaseUrl) {
    try {
      const rows = await prisma.adBanner.findMany({ orderBy: { createdAt: "asc" } });
      if (rows.length > 0) {
        return rows.map((ad) => ({
          id: ad.id,
          title: ad.title,
          placement: ad.placement as AdPlacement,
          imageUrl: ad.imageUrl,
          targetUrl: ad.targetUrl,
          altText: ad.altText,
          dimensions: ad.dimensions,
          clicks: ad.clicks,
          isActive: ad.isActive,
        }));
      }
    } catch {
      // fall through
    }
  }

  if (isSupabasePublicConfigured()) {
    const rows = await supabaseSelect<SupabaseAdWithClicksRow>(
      "ad_banners",
      "select=*&order=created_at.asc",
      { revalidate: 60 }
    );
    if (rows && rows.length > 0) {
      return rows.map((ad) => ({
        id: ad.id,
        title: ad.title,
        placement: ad.placement,
        imageUrl: ad.image_url,
        targetUrl: ad.target_url,
        altText: ad.alt_text,
        dimensions: ad.dimensions,
        clicks: ad.clicks ?? 0,
        isActive: ad.is_active,
      }));
    }
  }

  return mockAdBanners.map((b) => ({ ...b, clicks: 0 }));
}

export async function getNewsByTag(tag: string): Promise<NewsItem[]> {
  const all = await getPublishedNews({ limit: 200 });
  const needle = tag.trim().toLocaleLowerCase("tr-TR");
  return all.filter(
    (item) =>
      item.tags.some((t) => t.toLocaleLowerCase("tr-TR") === needle) ||
      item.category.toLocaleLowerCase("tr-TR").includes(needle)
  );
}
