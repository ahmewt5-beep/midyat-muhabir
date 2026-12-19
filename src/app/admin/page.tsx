"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import ImageUpload from "@/components/admin/ImageUpload";
import ConfirmModal from "@/components/admin/ConfirmModal";
import RichTextToolbar from "@/components/admin/RichTextToolbar";
import CommentsModerationTab from "@/components/admin/CommentsModerationTab";
import AdsManagementTab from "@/components/admin/AdsManagementTab";
import TipsInboxTab from "@/components/admin/TipsInboxTab";
import SettingsAndPollTab from "@/components/admin/SettingsAndPollTab";
import UsersManagementTab, { AdminUserRow } from "@/components/admin/UsersManagementTab";
import {
  Newspaper,
  PenTool,
  Users,
  Camera,
  Moon,
  Plus,
  Send,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Search,
  X,
  MessageSquare,
  Inbox,
  Megaphone,
  Settings,
  Shield,
  ChevronUp,
  ChevronDown,
  UserPlus,
} from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import type {
  NewsItem,
  HeadlineType,
  Columnist,
  PhotoGalleryItem,
  VideoNewsItem,
  CondolenceItem,
  PharmacyItem,
} from "@/lib/mock-data";
import type {
  AdminCommentItem,
  AdBannerWithClicks,
  CitizenTipItem,
  PollItem,
  SiteSettingsData,
} from "@/lib/data";

type AdminTab =
  | "news"
  | "columns"
  | "comments"
  | "tips"
  | "ads"
  | "media"
  | "condolences"
  | "pharmacies"
  | "settings"
  | "users";

interface PendingConfirm {
  title: string;
  description: string;
  onConfirm: () => Promise<void>;
}

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const isEditorial = session?.user?.role === "ADMIN" || session?.user?.role === "EDITOR";
  const isAdmin = session?.user?.role === "ADMIN";

  useEffect(() => {
    if (status === "unauthenticated" || (status === "authenticated" && !isEditorial)) {
      router.replace("/login?callbackUrl=/admin");
    }
  }, [status, isEditorial, router]);

  const [activeTab, setActiveTab] = useState<AdminTab>("news");
  const [confirmState, setConfirmState] = useState<PendingConfirm | null>(null);

  const newsContentRef = useRef<HTMLTextAreaElement | null>(null);
  const colContentRef = useRef<HTMLTextAreaElement | null>(null);

  // Genel bildirimler
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Listeler (API'den canlı)
  const [newsList, setNewsList] = useState<NewsItem[]>([]);
  const [columnists, setColumnists] = useState<Columnist[]>([]);
  const [galleries, setGalleries] = useState<PhotoGalleryItem[]>([]);
  const [videos, setVideos] = useState<VideoNewsItem[]>([]);
  const [condolences, setCondolences] = useState<CondolenceItem[]>([]);
  const [pharmacies, setPharmacies] = useState<PharmacyItem[]>([]);
  const [comments, setComments] = useState<AdminCommentItem[]>([]);
  const [ads, setAds] = useState<AdBannerWithClicks[]>([]);
  const [tips, setTips] = useState<CitizenTipItem[]>([]);
  const [activePoll, setActivePoll] = useState<PollItem | null>(null);
  const [siteSettings, setSiteSettings] = useState<SiteSettingsData | null>(null);
  const [usersList, setUsersList] = useState<AdminUserRow[]>([]);
  const [newsletterCount, setNewsletterCount] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState("");

  // Haber Form State
  const [editingNewsSlug, setEditingNewsSlug] = useState<string | null>(null);
  const [newsTitle, setNewsTitle] = useState("");
  const [newsSummary, setNewsSummary] = useState("");
  const [newsContent, setNewsContent] = useState("");
  const [newsImage, setNewsImage] = useState("");
  const [newsCategory, setNewsCategory] = useState(siteConfig.categories[0].name);
  const [newsHeadlineType, setNewsHeadlineType] = useState<HeadlineType>("MAIN");
  const [newsDisplayOrder, setNewsDisplayOrder] = useState<number>(1);
  const [newsAgency, setNewsAgency] = useState("Özel Haber");
  const [newsAuthor, setNewsAuthor] = useState("Midyat Muhabir Masası");
  const [newsTags, setNewsTags] = useState("");
  const [newsPublished, setNewsPublished] = useState(true);

  // Köşe Yazısı Form State
  const [colColumnistId, setColColumnistId] = useState("");
  const [colTitle, setColTitle] = useState("");
  const [colSummary, setColSummary] = useState("");
  const [colContent, setColContent] = useState("");

  // Yeni Köşe Yazarı Form State
  const [showNewColumnist, setShowNewColumnist] = useState(false);
  const [newColName, setNewColName] = useState("");
  const [newColColumnName, setNewColColumnName] = useState("");
  const [newColRole, setNewColRole] = useState("Köşe Yazarı");
  const [newColAvatar, setNewColAvatar] = useState("");
  const [newColBio, setNewColBio] = useState("");
  const [newColEmail, setNewColEmail] = useState("");

  // Medya Form State
  const [mediaType, setMediaType] = useState<"gallery" | "video">("gallery");
  const [mediaTitle, setMediaTitle] = useState("");
  const [mediaSummary, setMediaSummary] = useState("");
  const [mediaCover, setMediaCover] = useState("");
  const [mediaVideoUrl, setMediaVideoUrl] = useState("");
  const [mediaDuration, setMediaDuration] = useState("03:30");
  const [galleryExtraUrls, setGalleryExtraUrls] = useState("");

  // Taziye Form State
  const [deceasedName, setDeceasedName] = useState("");
  const [dateOfDeath, setDateOfDeath] = useState(() => new Date().toISOString().slice(0, 10));
  const [funeralTime, setFuneralTime] = useState("");
  const [funeralAddress, setFuneralAddress] = useState("");
  const [condolenceAddress, setCondolenceAddress] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [notes, setNotes] = useState("");

  // Eczane Form State
  const [pharmacyName, setPharmacyName] = useState("");
  const [pharmacyAddress, setPharmacyAddress] = useState("");
  const [pharmacyPhone, setPharmacyPhone] = useState("");
  const [pharmacyIsDuty, setPharmacyIsDuty] = useState(true);

  const flashSuccess = (msg: string) => {
    setErrorMsg("");
    setSuccessMsg(msg);
    window.setTimeout(() => setSuccessMsg(""), 4500);
  };

  const flashError = (msg: string) => {
    setSuccessMsg("");
    setErrorMsg(msg);
  };

  const fetchAllData = useCallback(async () => {
    try {
      const requests = [
        fetch("/api/news?all=true"),
        fetch("/api/columns"),
        fetch("/api/galleries"),
        fetch("/api/videos"),
        fetch("/api/condolences"),
        fetch("/api/pharmacies?all=true"),
        fetch("/api/comments?all=true"),
        fetch("/api/ads"),
        fetch("/api/tips"),
        fetch("/api/polls"),
        fetch("/api/settings"),
        fetch("/api/newsletter"),
      ];

      if (isAdmin) {
        requests.push(fetch("/api/users"));
      }

      const responses = await Promise.all(requests);
      const [
        nRes,
        cRes,
        gRes,
        vRes,
        coRes,
        pRes,
        cmRes,
        adRes,
        tipRes,
        pollRes,
        setRes,
        nlRes,
        usrRes,
      ] = responses;

      if (nRes.ok) {
        const data = (await nRes.json()) as NewsItem[];
        if (Array.isArray(data)) setNewsList(data);
      }
      if (cRes.ok) {
        const data = (await cRes.json()) as Columnist[];
        if (Array.isArray(data)) {
          setColumnists(data);
          if (data.length > 0) setColColumnistId((prev) => prev || data[0].id);
        }
      }
      if (gRes.ok) {
        const data = (await gRes.json()) as PhotoGalleryItem[];
        if (Array.isArray(data)) setGalleries(data);
      }
      if (vRes.ok) {
        const data = (await vRes.json()) as VideoNewsItem[];
        if (Array.isArray(data)) setVideos(data);
      }
      if (coRes.ok) {
        const data = (await coRes.json()) as CondolenceItem[];
        if (Array.isArray(data)) setCondolences(data);
      }
      if (pRes.ok) {
        const data = (await pRes.json()) as PharmacyItem[];
        if (Array.isArray(data)) setPharmacies(data);
      }
      if (cmRes.ok) {
        const data = (await cmRes.json()) as AdminCommentItem[];
        if (Array.isArray(data)) setComments(data);
      }
      if (adRes.ok) {
        const data = (await adRes.json()) as AdBannerWithClicks[];
        if (Array.isArray(data)) setAds(data);
      }
      if (tipRes.ok) {
        const data = (await tipRes.json()) as CitizenTipItem[];
        if (Array.isArray(data)) setTips(data);
      }
      if (pollRes.ok) {
        const data = (await pollRes.json()) as PollItem | null;
        if (data && data.id) setActivePoll(data);
      }
      if (setRes.ok) {
        const data = (await setRes.json()) as SiteSettingsData;
        if (data && data.siteName) setSiteSettings(data);
      }
      if (nlRes.ok) {
        const data = (await nlRes.json()) as { count?: number };
        setNewsletterCount(data.count ?? 0);
      }
      if (usrRes && usrRes.ok) {
        const data = (await usrRes.json()) as AdminUserRow[];
        if (Array.isArray(data)) setUsersList(data);
      }
    } catch {
      // ignore initial load error
    }
  }, [isAdmin]);

  useEffect(() => {
    if (status !== "authenticated" || !isEditorial) return;
    const timer = window.setTimeout(() => {
      void fetchAllData();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [status, isEditorial, fetchAllData]);

  if (status === "loading" || !isEditorial) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-xs font-black uppercase tracking-widest text-neutral-500">
          Yetki doğrulanıyor...
        </div>
      </div>
    );
  }

  const askConfirm = (title: string, description: string, onConfirm: () => Promise<void>) => {
    setConfirmState({ title, description, onConfirm });
  };

  const resetNewsForm = () => {
    setEditingNewsSlug(null);
    setNewsTitle("");
    setNewsSummary("");
    setNewsContent("");
    setNewsImage("");
    setNewsCategory(siteConfig.categories[0].name);
    setNewsHeadlineType("MAIN");
    setNewsDisplayOrder(1);
    setNewsAgency("Özel Haber");
    setNewsAuthor(session?.user?.name || "Midyat Muhabir Masası");
    setNewsTags("");
    setNewsPublished(true);
  };

  const startEditingNews = (item: NewsItem) => {
    setEditingNewsSlug(item.slug);
    setNewsTitle(item.title);
    setNewsSummary(item.summary);
    setNewsContent(item.content);
    setNewsImage(item.imageUrl);
    setNewsCategory(item.category);
    setNewsHeadlineType(item.headlineType);
    setNewsDisplayOrder(item.order || 1);
    setNewsAgency(item.agency);
    setNewsAuthor(item.author.name);
    setNewsTags(item.tags.join(", "));
    setNewsPublished(item.isPublished);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // 1. HABER KAYDET / GÜNCELLE / SIRALA / SİL
  const handleSaveNews = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsTitle.trim() || !newsSummary.trim() || !newsContent.trim()) {
      flashError("Lütfen başlık, spot ve haber içeriği alanlarını doldurun.");
      return;
    }

    setLoading(true);
    setErrorMsg("");

    try {
      const payload = {
        title: newsTitle,
        summary: newsSummary,
        content: newsContent,
        imageUrl: newsImage,
        category: newsCategory,
        headlineType: newsHeadlineType,
        displayOrder: Number(newsDisplayOrder) || 1,
        agency: newsAgency,
        authorName: newsAuthor,
        tags: newsTags,
        isPublished: newsPublished,
      };

      const url = editingNewsSlug
        ? `/api/news/${encodeURIComponent(editingNewsSlug)}`
        : "/api/news";
      const method = editingNewsSlug ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Haber kaydedilemedi.");

      await fetchAllData();
      resetNewsForm();
      flashSuccess(
        editingNewsSlug
          ? "Haber başarıyla güncellendi."
          : "Haber başarıyla kaydedildi ve yayına alındı."
      );
    } catch (err: unknown) {
      flashError(err instanceof Error ? err.message : "İşlem sırasında hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const handleReorderNews = async (item: NewsItem, delta: number) => {
    const nextOrder = Math.max(1, Math.min(99, (item.order || 1) + delta));
    try {
      const res = await fetch(`/api/news/${encodeURIComponent(item.slug)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayOrder: nextOrder }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Sıra güncellenemedi.");
      await fetchAllData();
      flashSuccess(`"${item.title}" manşet sırası ${nextOrder} olarak güncellendi.`);
    } catch (err: unknown) {
      flashError(err instanceof Error ? err.message : "Sıralama hatası.");
    }
  };

  const requestDeleteNews = (slug: string, title: string) => {
    askConfirm(
      "Haberi Kalıcı Olarak Sil",
      `"${title}" başlıklı haber veritabanından kalıcı olarak silinecektir. Devam etmek istiyor musunuz?`,
      async () => {
        setLoading(true);
        try {
          const res = await fetch(`/api/news/${encodeURIComponent(slug)}`, { method: "DELETE" });
          const data = (await res.json()) as { error?: string };
          if (!res.ok) throw new Error(data.error || "Haber silinemedi.");
          setNewsList((prev) => prev.filter((n) => n.slug !== slug));
          flashSuccess("Haber kalıcı olarak silindi.");
        } catch (err: unknown) {
          flashError(err instanceof Error ? err.message : "Silme işlemi başarısız.");
        } finally {
          setLoading(false);
        }
      }
    );
  };

  // 2. KÖŞE YAZISI & YAZAR İŞLEMLERİ
  const handleSaveColumn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!colColumnistId || !colTitle.trim() || !colSummary.trim() || !colContent.trim()) {
      flashError("Tüm köşe yazısı alanları zorunludur.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/columns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          columnistId: colColumnistId,
          title: colTitle,
          summary: colSummary,
          content: colContent,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Köşe yazısı kaydedilemedi.");

      setColTitle("");
      setColSummary("");
      setColContent("");
      await fetchAllData();
      flashSuccess("Köşe yazısı başarıyla yayımlandı.");
    } catch (err: unknown) {
      flashError(err instanceof Error ? err.message : "Köşe yazısı kaydedilemedi.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateColumnist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColName.trim() || !newColColumnName.trim() || !newColBio.trim()) {
      flashError("Yazar adı, köşe başlığı ve biyografi zorunludur.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/columnists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newColName,
          columnName: newColColumnName,
          roleTitle: newColRole,
          avatarUrl: newColAvatar,
          bio: newColBio,
          email: newColEmail,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Yazar eklenemedi.");
      setNewColName("");
      setNewColColumnName("");
      setNewColRole("Köşe Yazarı");
      setNewColAvatar("");
      setNewColBio("");
      setNewColEmail("");
      setShowNewColumnist(false);
      await fetchAllData();
      flashSuccess("Yeni köşe yazarı kadroya eklendi.");
    } catch (err: unknown) {
      flashError(err instanceof Error ? err.message : "Yazar ekleme hatası.");
    } finally {
      setLoading(false);
    }
  };

  const requestDeleteColumnist = (id: string, name: string) => {
    askConfirm(
      "Köşe Yazarını Sil",
      `${name} adlı yazar ve ilişkili kayıtları kaldırılacaktır. Emin misiniz?`,
      async () => {
        try {
          const res = await fetch(`/api/columnists?id=${encodeURIComponent(id)}`, {
            method: "DELETE",
          });
          const data = (await res.json()) as { error?: string };
          if (!res.ok) throw new Error(data.error || "Yazar silinemedi.");
          await fetchAllData();
          flashSuccess("Köşe yazarı silindi.");
        } catch (err: unknown) {
          flashError(err instanceof Error ? err.message : "Silme hatası.");
        }
      }
    );
  };

  const requestDeleteColumn = (id: string, title: string) => {
    askConfirm(
      "Köşe Yazısını Sil",
      `"${title}" başlıklı köşe yazısı silinecektir. Devam edilsin mi?`,
      async () => {
        try {
          const res = await fetch(`/api/columns?id=${encodeURIComponent(id)}`, {
            method: "DELETE",
          });
          const data = (await res.json()) as { error?: string };
          if (!res.ok) throw new Error(data.error || "Silinemedi.");
          await fetchAllData();
          flashSuccess("Köşe yazısı silindi.");
        } catch (err: unknown) {
          flashError(err instanceof Error ? err.message : "Silme hatası.");
        }
      }
    );
  };

  // 3. YORUM MODERASYONU
  const handleCommentApproveToggle = async (id: string, isApproved: boolean) => {
    try {
      const res = await fetch("/api/comments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isApproved }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Yorum durumu güncellenemedi.");
      await fetchAllData();
      flashSuccess(isApproved ? "Yorum onaylanarak yayına alındı." : "Yorum yayından gizlendi.");
    } catch (err: unknown) {
      flashError(err instanceof Error ? err.message : "Yorum güncelleme hatası.");
    }
  };

  const requestDeleteComment = (id: string) => {
    askConfirm("Yorumu Sil", "Bu okuyucu yorumu kalıcı olarak silinecektir.", async () => {
      try {
        const res = await fetch(`/api/comments?id=${encodeURIComponent(id)}`, { method: "DELETE" });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) throw new Error(data.error || "Yorum silinemedi.");
        await fetchAllData();
        flashSuccess("Yorum silindi.");
      } catch (err: unknown) {
        flashError(err instanceof Error ? err.message : "Silme hatası.");
      }
    });
  };

  // 4. İHBAR KUTUSU
  const handleConvertTipToNews = (tip: CitizenTipItem) => {
    resetNewsForm();
    setNewsTitle(tip.title);
    setNewsSummary(
      tip.description.length > 180 ? `${tip.description.slice(0, 177).trim()}...` : tip.description
    );
    const locationPrefix = tip.location ? `**Konum:** ${tip.location}\n\n` : "";
    setNewsContent(`${locationPrefix}${tip.description}`);
    if (tip.imageUrl) setNewsImage(tip.imageUrl);
    setNewsAgency("Özel Haber");
    setNewsHeadlineType("NORMAL");
    setNewsPublished(false); // Editör teyit edip yayınlasın
    setActiveTab("news");
    window.scrollTo({ top: 0, behavior: "smooth" });
    flashSuccess("İhbar içeriği haber formuna taslak olarak aktarıldı. Düzenleyip yayınlayabilirsiniz.");
    void fetch("/api/tips", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: tip.id, status: "PUBLISHED" }),
    }).then(() => fetchAllData());
  };

  const handleTipStatusChange = async (id: string, nextStatus: string) => {
    try {
      const res = await fetch("/api/tips", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: nextStatus }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "İhbar durumu güncellenemedi.");
      await fetchAllData();
      flashSuccess("İhbar durumu güncellendi.");
    } catch (err: unknown) {
      flashError(err instanceof Error ? err.message : "Güncelleme hatası.");
    }
  };

  const requestDeleteTip = (id: string) => {
    askConfirm("İhbarı Sil", "Bu vatandaş ihbarı kalıcı olarak silinecektir.", async () => {
      try {
        const res = await fetch(`/api/tips?id=${encodeURIComponent(id)}`, { method: "DELETE" });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) throw new Error(data.error || "İhbar silinemedi.");
        await fetchAllData();
        flashSuccess("İhbar silindi.");
      } catch (err: unknown) {
        flashError(err instanceof Error ? err.message : "Silme hatası.");
      }
    });
  };

  // 5. REKLAM YÖNETİMİ
  const handleSaveAd = async (adPayload: {
    id: string;
    title: string;
    imageUrl: string;
    targetUrl: string;
    isActive: boolean;
  }) => {
    try {
      const res = await fetch("/api/ads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(adPayload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Reklam güncellenemedi.");
      await fetchAllData();
      flashSuccess("Reklam alanı başarıyla güncellendi.");
    } catch (err: unknown) {
      flashError(err instanceof Error ? err.message : "Reklam güncelleme hatası.");
    }
  };

  // 6. MEDYA (GALERİ & VİDEO)
  const handleSaveMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaTitle.trim()) {
      flashError("Başlık zorunludur.");
      return;
    }
    setLoading(true);
    try {
      if (mediaType === "gallery") {
        if (!mediaCover.trim()) throw new Error("Foto galeri için kapak görseli gereklidir.");
        const extraPhotos = galleryExtraUrls
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean)
          .map((line) => {
            const [url, caption] = line.split("|").map((s) => s.trim());
            return { url, caption: caption || mediaTitle };
          });

        const photos = [{ url: mediaCover, caption: mediaTitle }, ...extraPhotos];
        const res = await fetch("/api/galleries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: mediaTitle,
            description: mediaSummary,
            coverImage: mediaCover,
            photos,
          }),
        });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) throw new Error(data.error || "Foto galeri kaydedilemedi.");
        flashSuccess("Foto galeri başarıyla yayımlandı.");
      } else {
        const res = await fetch("/api/videos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: mediaTitle,
            summary: mediaSummary,
            thumbnailUrl: mediaCover,
            videoUrl: mediaVideoUrl,
            duration: mediaDuration,
          }),
        });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) throw new Error(data.error || "Video haber kaydedilemedi.");
        flashSuccess("Video haber başarıyla yayımlandı.");
      }

      setMediaTitle("");
      setMediaSummary("");
      setMediaCover("");
      setMediaVideoUrl("");
      setGalleryExtraUrls("");
      await fetchAllData();
    } catch (err: unknown) {
      flashError(err instanceof Error ? err.message : "Medya kaydedilemedi.");
    } finally {
      setLoading(false);
    }
  };

  const requestDeleteMedia = (type: "gallery" | "video", id: string, title: string) => {
    askConfirm(
      type === "gallery" ? "Foto Galeriyi Sil" : "Video Haberi Sil",
      `"${title}" kalıcı olarak silinecektir.`,
      async () => {
        try {
          const endpoint = type === "gallery" ? "/api/galleries" : "/api/videos";
          const res = await fetch(`${endpoint}?id=${encodeURIComponent(id)}`, { method: "DELETE" });
          const data = (await res.json()) as { error?: string };
          if (!res.ok) throw new Error(data.error || "Silinemedi.");
          await fetchAllData();
          flashSuccess("Medya içeriği silindi.");
        } catch (err: unknown) {
          flashError(err instanceof Error ? err.message : "Silme hatası.");
        }
      }
    );
  };

  // 7. TAZİYE
  const handleSaveCondolence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deceasedName.trim() || !funeralAddress.trim() || !condolenceAddress.trim()) {
      flashError("Merhum adı, defin yeri ve taziye evi zorunludur.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/condolences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deceasedName,
          dateOfDeath,
          funeralTime,
          funeralAddress,
          condolenceAddress,
          contactName,
          contactPhone,
          notes,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Taziye ilanı kaydedilemedi.");

      setDeceasedName("");
      setFuneralTime("");
      setFuneralAddress("");
      setCondolenceAddress("");
      setContactName("");
      setContactPhone("");
      setNotes("");
      await fetchAllData();
      flashSuccess("Vefat ve taziye ilanı yayımlandı.");
    } catch (err: unknown) {
      flashError(err instanceof Error ? err.message : "Taziye kaydedilemedi.");
    } finally {
      setLoading(false);
    }
  };

  const requestDeleteCondolence = (id: string, name: string) => {
    askConfirm("Taziye İlanını Sil", `"${name}" taziye ilanı silinecektir.`, async () => {
      try {
        const res = await fetch(`/api/condolences?id=${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) throw new Error(data.error || "Silinemedi.");
        await fetchAllData();
        flashSuccess("Taziye ilanı silindi.");
      } catch (err: unknown) {
        flashError(err instanceof Error ? err.message : "Silme hatası.");
      }
    });
  };

  // 8. ECZANE
  const handleSavePharmacy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pharmacyName.trim() || !pharmacyAddress.trim() || !pharmacyPhone.trim()) {
      flashError("Eczane adı, adresi ve telefonu zorunludur.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/pharmacies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: pharmacyName,
          address: pharmacyAddress,
          phone: pharmacyPhone,
          isDuty: pharmacyIsDuty,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Eczane kaydedilemedi.");

      setPharmacyName("");
      setPharmacyAddress("");
      setPharmacyPhone("");
      await fetchAllData();
      flashSuccess("Eczane başarıyla eklendi.");
    } catch (err: unknown) {
      flashError(err instanceof Error ? err.message : "Eczane kaydedilemedi.");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleDuty = async (pharmacy: PharmacyItem) => {
    try {
      const res = await fetch("/api/pharmacies", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: pharmacy.id, isDuty: !pharmacy.isDuty }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Güncellenemedi.");
      await fetchAllData();
      flashSuccess(`${pharmacy.name} nöbet durumu güncellendi.`);
    } catch (err: unknown) {
      flashError(err instanceof Error ? err.message : "Güncelleme hatası.");
    }
  };

  const requestDeletePharmacy = (id: string, name: string) => {
    askConfirm("Eczane Kaydını Sil", `"${name}" listeden kaldırılacaktır.`, async () => {
      try {
        const res = await fetch(`/api/pharmacies?id=${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) throw new Error(data.error || "Silinemedi.");
        await fetchAllData();
        flashSuccess("Eczane kaydı silindi.");
      } catch (err: unknown) {
        flashError(err instanceof Error ? err.message : "Silme hatası.");
      }
    });
  };

  // 9. ANKET & AYARLAR
  const handleCreatePoll = async (question: string, options: string[]) => {
    try {
      const res = await fetch("/api/polls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, options }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Anket oluşturulamadı.");
      await fetchAllData();
      flashSuccess("Yeni anket ana sayfada yayına alındı.");
    } catch (err: unknown) {
      flashError(err instanceof Error ? err.message : "Anket hatası.");
    }
  };

  const handleSaveSettings = async (next: SiteSettingsData) => {
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Site ayarları kaydedilemedi.");
      await fetchAllData();
      flashSuccess("Kurumsal site ayarları ve künye güncellendi.");
    } catch (err: unknown) {
      flashError(err instanceof Error ? err.message : "Ayar güncelleme hatası.");
    }
  };

  // 10. KULLANICI & ŞİFRE
  const handleCreateUser = async (payload: {
    name: string;
    email: string;
    password: string;
    role: string;
  }) => {
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Kullanıcı oluşturulamadı.");
      await fetchAllData();
      flashSuccess("Yeni yazı işleri hesabı oluşturuldu.");
    } catch (err: unknown) {
      flashError(err instanceof Error ? err.message : "Hesap oluşturma hatası.");
    }
  };

  const handleChangePassword = async (currentPassword: string, newPassword: string) => {
    try {
      const res = await fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) throw new Error(data.error || "Şifre değiştirilemedi.");
      flashSuccess(data.message || "Şifreniz başarıyla güncellendi.");
    } catch (err: unknown) {
      flashError(err instanceof Error ? err.message : "Şifre güncelleme hatası.");
    }
  };

  const requestDeleteUser = (id: string) => {
    askConfirm("Hesabı Sil", "Bu yazı işleri hesabı kalıcı olarak silinecektir.", async () => {
      try {
        const res = await fetch(`/api/users?id=${encodeURIComponent(id)}`, { method: "DELETE" });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) throw new Error(data.error || "Kullanıcı silinemedi.");
        await fetchAllData();
        flashSuccess("Hesap silindi.");
      } catch (err: unknown) {
        flashError(err instanceof Error ? err.message : "Silme hatası.");
      }
    });
  };

  const filteredNews = newsList.filter((n) =>
    n.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pendingCommentsCount = comments.filter((c) => !c.isApproved).length;
  const newTipsCount = tips.filter((t) => t.status === "NEW").length;
  const activeAdsCount = ads.filter((a) => a.isActive).length;
  const dutyPharmacyCount = pharmacies.filter((p) => p.isDuty).length;

  const inputClass =
    "w-full px-3 py-2 text-xs bg-neutral-50 dark:bg-black border border-neutral-300 dark:border-neutral-700 text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white";

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <ConfirmModal
        open={Boolean(confirmState)}
        title={confirmState?.title || ""}
        description={confirmState?.description || ""}
        confirmLabel="Evet, Sil"
        onCancel={() => setConfirmState(null)}
        onConfirm={() => {
          const fn = confirmState?.onConfirm;
          setConfirmState(null);
          if (fn) void fn();
        }}
      />

      <div className="max-w-7xl mx-auto space-y-6">
        {/* Üst Yönetim Başlığı */}
        <div className="bg-black text-white p-6 border-2 border-black dark:border-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="bg-white text-black text-[10px] font-black px-2.5 py-0.5 tracking-widest uppercase">
                YAZI İŞLERİ PANELİ
              </span>
              <span className="text-xs text-neutral-400 font-bold">
                {siteSettings?.siteName || siteConfig.name}
              </span>
            </div>
            <h1 className="font-masthead text-2xl sm:text-3xl font-black mt-1.5">
              HABER VE YAYIN YÖNETİM MERKEZİ
            </h1>
            <p className="text-xs text-neutral-400 mt-1">
              Manşet sıralama, zengin editör, yorum moderasyonu, vatandaş ihbar kutusu, reklam, anket
              ve künye yönetimi.
            </p>
          </div>

          <div className="flex items-center space-x-2 text-xs bg-neutral-900 border border-neutral-700 px-3.5 py-2">
            <ShieldCheck className="h-4 w-4 text-white" />
            <span className="font-bold">
              {session?.user?.name} ({session?.user?.role})
            </span>
          </div>
        </div>

        {/* Üst KPI Özet Kartları */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {[
            { label: "Toplam Haber", value: newsList.length, tab: "news" as AdminTab },
            { label: "Bekleyen Yorum", value: pendingCommentsCount, tab: "comments" as AdminTab },
            { label: "Yeni İhbar", value: newTipsCount, tab: "tips" as AdminTab },
            { label: "Aktif Reklam", value: activeAdsCount, tab: "ads" as AdminTab },
            { label: "Köşe Yazarı", value: columnists.length, tab: "columns" as AdminTab },
            { label: "Nöbetçi Eczane", value: dutyPharmacyCount, tab: "pharmacies" as AdminTab },
            { label: "Bülten Abonesi", value: newsletterCount, tab: "settings" as AdminTab },
          ].map((kpi) => (
            <button
              key={kpi.label}
              type="button"
              onClick={() => setActiveTab(kpi.tab)}
              className="text-left p-3.5 bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 hover:border-black dark:hover:border-white transition-colors cursor-pointer"
            >
              <span className="block text-[10px] font-black uppercase tracking-wider text-neutral-500">
                {kpi.label}
              </span>
              <span className="block font-masthead text-2xl font-black text-black dark:text-white mt-1">
                {kpi.value}
              </span>
            </button>
          ))}
        </div>

        {/* Bildirimler */}
        {successMsg && (
          <div className="p-3.5 bg-white dark:bg-neutral-900 border-2 border-black dark:border-white text-black dark:text-white text-xs font-black flex items-center space-x-2">
            <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3.5 bg-neutral-100 dark:bg-neutral-900 border-2 border-neutral-500 text-black dark:text-white text-xs font-black flex items-center space-x-2">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Sekmeler */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-2 border-b-2 border-black dark:border-white">
          {(
            [
              { id: "news", label: "Haberler", icon: Newspaper, badge: 0 },
              { id: "columns", label: "Yazarlar", icon: PenTool, badge: 0 },
              { id: "comments", label: "Yorumlar", icon: MessageSquare, badge: pendingCommentsCount },
              { id: "tips", label: "İhbarlar", icon: Inbox, badge: newTipsCount },
              { id: "ads", label: "Reklamlar", icon: Megaphone, badge: 0 },
              { id: "media", label: "Medya", icon: Camera, badge: 0 },
              { id: "condolences", label: "Taziye", icon: Users, badge: 0 },
              { id: "pharmacies", label: "Eczane", icon: Moon, badge: 0 },
              { id: "settings", label: "Anket & Ayar", icon: Settings, badge: 0 },
              { id: "users", label: "Hesaplar", icon: Shield, badge: 0 },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-1.5 px-3.5 py-2 text-xs font-black uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? "bg-black dark:bg-white text-white dark:text-black"
                    : "bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:border-black dark:hover:border-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
                {tab.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.5 text-[9px] font-black ${
                      active
                        ? "bg-white text-black dark:bg-black dark:text-white"
                        : "bg-black text-white dark:bg-white dark:text-black"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* 1. SEKME: HABERLER & MANŞET */}
        {activeTab === "news" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6">
              <div className="flex items-center justify-between pb-3 mb-5 border-b border-neutral-200 dark:border-neutral-800">
                <h2 className="text-sm font-black uppercase tracking-widest flex items-center space-x-2">
                  <Plus className="h-4 w-4" />
                  <span>{editingNewsSlug ? "Haberi Düzenle" : "Yeni Haber / Manşet Girişi"}</span>
                </h2>
                {editingNewsSlug && (
                  <button
                    type="button"
                    onClick={resetNewsForm}
                    className="inline-flex items-center space-x-1 text-xs font-bold text-neutral-500 hover:text-black dark:hover:text-white cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>İptal</span>
                  </button>
                )}
              </div>

              <form onSubmit={handleSaveNews} className="space-y-4">
                <div className="p-3 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-3">
                  <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500">
                    Manşet Yerleşim Tipi &amp; Sıra Numarası
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-black">
                    {(
                      [
                        { id: "MAIN", label: "Ana Manşet (1-15)" },
                        { id: "SURMANSET", label: "Sürmanşet (4'lü)" },
                        { id: "FLASH", label: "Son Dakika" },
                        { id: "NORMAL", label: "Normal Haber" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setNewsHeadlineType(opt.id)}
                        className={`p-2 border text-center transition-colors cursor-pointer ${
                          newsHeadlineType === opt.id
                            ? "bg-black dark:bg-white text-white dark:text-black border-black dark:border-white"
                            : "bg-white dark:bg-black text-neutral-700 dark:text-neutral-300 border-neutral-300 dark:border-neutral-700"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center space-x-3 pt-1">
                    <label className="text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                      Manşet Sıra No (1 = En Başta):
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={99}
                      value={newsDisplayOrder}
                      onChange={(e) => setNewsDisplayOrder(Number(e.target.value) || 1)}
                      className="w-20 px-2.5 py-1 text-xs font-black bg-white dark:bg-black border border-neutral-300 dark:border-neutral-700 text-black dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
                    Haber Başlığı *
                  </label>
                  <input
                    type="text"
                    value={newsTitle}
                    onChange={(e) => setNewsTitle(e.target.value)}
                    placeholder="Çarpıcı gazete başlığı..."
                    className={`${inputClass} font-bold`}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
                      Kategori *
                    </label>
                    <select
                      value={newsCategory}
                      onChange={(e) => setNewsCategory(e.target.value)}
                      className={`${inputClass} font-bold`}
                    >
                      {siteConfig.categories.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
                      Ajans / Kaynak
                    </label>
                    <select
                      value={newsAgency}
                      onChange={(e) => setNewsAgency(e.target.value)}
                      className={`${inputClass} font-bold`}
                    >
                      <option value="Özel Haber">Özel Haber (Midyat Muhabir)</option>
                      <option value="AA">Anadolu Ajansı (AA)</option>
                      <option value="İHA">İhlas Haber Ajansı (İHA)</option>
                      <option value="DHA">Demirören Haber Ajansı (DHA)</option>
                      <option value="Basın Bülteni">Resmi Basın Bülteni</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
                    Spot / Özet *
                  </label>
                  <textarea
                    rows={2}
                    value={newsSummary}
                    onChange={(e) => setNewsSummary(e.target.value)}
                    placeholder="Manşet altında görünecek 1-2 cümlelik özet..."
                    className={inputClass}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                    Manşet Görseli (URL veya Dosya Yükle)
                  </label>
                  <input
                    type="url"
                    value={newsImage}
                    onChange={(e) => setNewsImage(e.target.value)}
                    placeholder="https://..."
                    className={inputClass}
                  />
                  <ImageUpload value={newsImage} onChange={setNewsImage} />
                </div>

                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
                    Haber Metni * (Zengin Editöryal Araç Çubuğu Destekli)
                  </label>
                  <RichTextToolbar
                    textareaRef={newsContentRef}
                    value={newsContent}
                    onChange={setNewsContent}
                  />
                  <textarea
                    ref={newsContentRef}
                    rows={8}
                    value={newsContent}
                    onChange={(e) => setNewsContent(e.target.value)}
                    placeholder="Paragrafları boş satırla ayırın. Ara başlık, alıntı, fotoğraf, YouTube veya X için üstteki araç çubuğunu kullanabilirsiniz."
                    className={inputClass}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
                      Etiketler (Virgülle ayırın)
                    </label>
                    <input
                      type="text"
                      value={newsTags}
                      onChange={(e) => setNewsTags(e.target.value)}
                      placeholder="Midyat, Gündem, Son Dakika"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
                      Muhabir / Editör
                    </label>
                    <input
                      type="text"
                      value={newsAuthor}
                      onChange={(e) => setNewsAuthor(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <label className="flex items-center space-x-2 text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newsPublished}
                    onChange={(e) => setNewsPublished(e.target.checked)}
                    className="h-4 w-4 accent-black dark:accent-white"
                  />
                  <span>Hemen Yayına Al (İşaretsizse Taslak olarak saklanır)</span>
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-black dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-widest hover:opacity-85 disabled:opacity-50 transition-opacity flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  <span>
                    {loading
                      ? "Kaydediliyor..."
                      : editingNewsSlug
                      ? "Değişiklikleri Kaydet"
                      : "Haberi Yayınla"}
                  </span>
                </button>
              </form>
            </div>

            {/* SAĞ: MEVCUT HABERLER LİSTESİ & MANŞET SIRALAMA */}
            <div className="lg:col-span-5 bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6 flex flex-col">
              <h3 className="font-black text-xs uppercase tracking-widest pb-3 mb-3 border-b border-neutral-200 dark:border-neutral-800">
                KAYITLI HABERLER &amp; SIRALAMA ({filteredNews.length})
              </h3>

              <div className="relative mb-4">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-neutral-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Başlıklarda ara..."
                  className={`${inputClass} pl-8`}
                />
              </div>

              <div className="flex-1 overflow-y-auto max-h-[760px] divide-y divide-neutral-200 dark:divide-neutral-800 pr-1">
                {filteredNews.map((item) => (
                  <div key={item.id} className="py-3 first:pt-0 flex items-start justify-between gap-2">
                    <div className="flex items-start space-x-2.5 min-w-0">
                      <div className="relative h-12 w-16 overflow-hidden flex-shrink-0 bg-neutral-900">
                        <Image
                          src={item.imageUrl}
                          alt={item.title}
                          fill
                          unoptimized
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[9px] font-black uppercase tracking-wider text-neutral-500 block">
                          #{item.order || 1} [{item.headlineType}] • {item.category}{" "}
                          {!item.isPublished ? "• TASLAK" : ""}
                        </span>
                        <h4 className="text-xs font-bold text-black dark:text-white line-clamp-2 leading-snug">
                          {item.title}
                        </h4>
                        <span className="text-[10px] text-neutral-500">
                          {item.agency} • {item.views.toLocaleString("tr-TR")} okunma
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-0.5 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleReorderNews(item, -1)}
                        className="p-1 text-neutral-400 hover:text-black dark:hover:text-white cursor-pointer"
                        title="Sırayı Yukarı Taşı"
                      >
                        <ChevronUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleReorderNews(item, 1)}
                        className="p-1 text-neutral-400 hover:text-black dark:hover:text-white cursor-pointer"
                        title="Sırayı Aşağı Taşı"
                      >
                        <ChevronDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditingNews(item)}
                        className="p-1 text-neutral-500 hover:text-black dark:hover:text-white cursor-pointer"
                        title="Düzenle"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => requestDeleteNews(item.slug, item.title)}
                        className="p-1 text-neutral-500 hover:text-black dark:hover:text-white cursor-pointer"
                        title="Sil"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 2. SEKME: KÖŞE YAZARLARI & YAZILARI */}
        {activeTab === "columns" && (
          <div className="space-y-6">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowNewColumnist((v) => !v)}
                className="inline-flex items-center space-x-1.5 px-4 py-2 bg-black dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-wider cursor-pointer"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>{showNewColumnist ? "Yazar Formunu Gizle" : "Yeni Köşe Yazarı Ekle"}</span>
              </button>
            </div>

            {showNewColumnist && (
              <form
                onSubmit={handleCreateColumnist}
                className="bg-white dark:bg-[#121215] border-2 border-black dark:border-white p-6 space-y-4"
              >
                <h2 className="text-sm font-black uppercase tracking-widest pb-3 border-b border-neutral-200 dark:border-neutral-800">
                  Yeni Köşe Yazarı Profili Oluştur
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-black uppercase text-neutral-500 mb-1">
                      Ad Soyad *
                    </label>
                    <input
                      type="text"
                      required
                      value={newColName}
                      onChange={(e) => setNewColName(e.target.value)}
                      className={`${inputClass} font-bold`}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase text-neutral-500 mb-1">
                      Köşe Adı *
                    </label>
                    <input
                      type="text"
                      required
                      value={newColColumnName}
                      onChange={(e) => setNewColColumnName(e.target.value)}
                      placeholder="Örn: Taş Sokaktan Notlar"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase text-neutral-500 mb-1">
                      Ünvan / Görev
                    </label>
                    <input
                      type="text"
                      value={newColRole}
                      onChange={(e) => setNewColRole(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-black uppercase text-neutral-500 mb-1">
                      Portre Fotoğraf URL (veya yükleyin)
                    </label>
                    <input
                      type="url"
                      value={newColAvatar}
                      onChange={(e) => setNewColAvatar(e.target.value)}
                      placeholder="https://..."
                      className={inputClass}
                    />
                    <div className="mt-2">
                      <ImageUpload
                        label="Portre Yükle"
                        value={newColAvatar}
                        onChange={setNewColAvatar}
                      />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] font-black uppercase text-neutral-500 mb-1">
                        E-Posta (İsteğe Bağlı)
                      </label>
                      <input
                        type="email"
                        value={newColEmail}
                        onChange={(e) => setNewColEmail(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase text-neutral-500 mb-1">
                        Kısa Biyografi *
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={newColBio}
                        onChange={(e) => setNewColBio(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 bg-black dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-widest cursor-pointer"
                >
                  {loading ? "Kaydediliyor..." : "Yazarı Kadroya Ekle"}
                </button>
              </form>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <form
                onSubmit={handleSaveColumn}
                className="lg:col-span-7 bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6 space-y-4"
              >
                <h2 className="text-sm font-black uppercase tracking-widest pb-3 border-b border-neutral-200 dark:border-neutral-800">
                  Yeni Köşe Yazısı Yayınla
                </h2>

                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
                    Yazar *
                  </label>
                  <select
                    value={colColumnistId}
                    onChange={(e) => setColColumnistId(e.target.value)}
                    className={`${inputClass} font-bold`}
                    required
                  >
                    {columnists.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} — {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
                    Yazı Başlığı *
                  </label>
                  <input
                    type="text"
                    value={colTitle}
                    onChange={(e) => setColTitle(e.target.value)}
                    className={`${inputClass} font-bold`}
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
                    Özet (Spot) *
                  </label>
                  <textarea
                    rows={2}
                    value={colSummary}
                    onChange={(e) => setColSummary(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
                    Köşe Yazısı Metni *
                  </label>
                  <RichTextToolbar
                    textareaRef={colContentRef}
                    value={colContent}
                    onChange={setColContent}
                  />
                  <textarea
                    ref={colContentRef}
                    rows={8}
                    value={colContent}
                    onChange={(e) => setColContent(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 bg-black dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-widest cursor-pointer"
                >
                  {loading ? "Kaydediliyor..." : "Köşe Yazısını Yayımla"}
                </button>
              </form>

              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6">
                  <h3 className="text-xs font-black uppercase tracking-widest pb-3 mb-3 border-b border-neutral-200 dark:border-neutral-800">
                    YAZAR KADROSU ({columnists.length})
                  </h3>
                  <div className="divide-y divide-neutral-200 dark:divide-neutral-800 max-h-[240px] overflow-y-auto">
                    {columnists.map((c) => (
                      <div key={c.id} className="py-2.5 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="text-xs font-black truncate">{c.name}</h4>
                          <span className="text-[10px] text-neutral-500">
                            {c.title} • {c.columns.length} yazı
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => requestDeleteColumnist(c.id, c.name)}
                          className="p-1 text-neutral-400 hover:text-black dark:hover:text-white cursor-pointer"
                          title="Yazarı Sil"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6">
                  <h3 className="text-xs font-black uppercase tracking-widest pb-3 mb-3 border-b border-neutral-200 dark:border-neutral-800">
                    YAYINDAKİ KÖŞE YAZILARI
                  </h3>
                  <div className="divide-y divide-neutral-200 dark:divide-neutral-800 max-h-[340px] overflow-y-auto">
                    {columnists.flatMap((c) =>
                      c.columns.map((col) => (
                        <div key={col.id} className="py-3 flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[10px] font-black uppercase text-neutral-500">
                              {c.name} • {c.title}
                            </span>
                            <h4 className="text-xs font-bold text-black dark:text-white">
                              {col.title}
                            </h4>
                          </div>
                          <button
                            type="button"
                            onClick={() => requestDeleteColumn(col.id, col.title)}
                            className="p-1 text-neutral-400 hover:text-black dark:hover:text-white cursor-pointer"
                            title="Sil"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. SEKME: YORUM MODERASYONU */}
        {activeTab === "comments" && (
          <CommentsModerationTab
            comments={comments}
            onApproveToggle={handleCommentApproveToggle}
            onDelete={requestDeleteComment}
          />
        )}

        {/* 4. SEKME: VATANDAŞ İHBAR KUTUSU */}
        {activeTab === "tips" && (
          <TipsInboxTab
            tips={tips}
            onConvertToNews={handleConvertTipToNews}
            onStatusChange={handleTipStatusChange}
            onDelete={requestDeleteTip}
          />
        )}

        {/* 5. SEKME: REKLAM YÖNETİMİ */}
        {activeTab === "ads" && <AdsManagementTab ads={ads} onSaveAd={handleSaveAd} />}

        {/* 6. SEKME: GALERİ & VİDEO */}
        {activeTab === "media" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={handleSaveMedia}
              className="lg:col-span-7 bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6 space-y-4"
            >
              <h2 className="text-sm font-black uppercase tracking-widest pb-3 border-b border-neutral-200 dark:border-neutral-800">
                Foto Galeri veya Video Haber Ekle
              </h2>

              <div className="flex items-center space-x-3 text-xs font-black">
                <button
                  type="button"
                  onClick={() => setMediaType("gallery")}
                  className={`px-4 py-2 border cursor-pointer ${
                    mediaType === "gallery"
                      ? "bg-black dark:bg-white text-white dark:text-black border-black dark:border-white"
                      : "border-neutral-300 dark:border-neutral-700"
                  }`}
                >
                  Foto Galeri
                </button>
                <button
                  type="button"
                  onClick={() => setMediaType("video")}
                  className={`px-4 py-2 border cursor-pointer ${
                    mediaType === "video"
                      ? "bg-black dark:bg-white text-white dark:text-black border-black dark:border-white"
                      : "border-neutral-300 dark:border-neutral-700"
                  }`}
                >
                  Video Haber
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
                  Başlık *
                </label>
                <input
                  type="text"
                  value={mediaTitle}
                  onChange={(e) => setMediaTitle(e.target.value)}
                  className={`${inputClass} font-bold`}
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
                  Açıklama / Özet
                </label>
                <textarea
                  rows={2}
                  value={mediaSummary}
                  onChange={(e) => setMediaSummary(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="space-y-2">
                <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                  Kapak Fotoğrafı (URL veya Yükle)
                </label>
                <input
                  type="url"
                  value={mediaCover}
                  onChange={(e) => setMediaCover(e.target.value)}
                  placeholder="https://..."
                  className={inputClass}
                />
                <ImageUpload value={mediaCover} onChange={setMediaCover} />
              </div>

              {mediaType === "gallery" ? (
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
                    Ek Galeri Fotoğrafları (Her satır: URL | Açıklama)
                  </label>
                  <textarea
                    rows={4}
                    value={galleryExtraUrls}
                    onChange={(e) => setGalleryExtraUrls(e.target.value)}
                    placeholder="https://.../foto2.jpg | Tarihi sokaktan bir kare"
                    className={inputClass}
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
                      YouTube veya MP4 Video URL
                    </label>
                    <input
                      type="url"
                      value={mediaVideoUrl}
                      onChange={(e) => setMediaVideoUrl(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
                      Süre
                    </label>
                    <input
                      type="text"
                      value={mediaDuration}
                      onChange={(e) => setMediaDuration(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-black dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-widest cursor-pointer"
              >
                {loading
                  ? "Kaydediliyor..."
                  : mediaType === "gallery"
                  ? "Foto Galeriyi Yayımla"
                  : "Video Haberi Yayımla"}
              </button>
            </form>

            <div className="lg:col-span-5 bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6 space-y-6">
              <div>
                <h3 className="text-xs font-black uppercase tracking-widest pb-2 mb-2 border-b border-neutral-200 dark:border-neutral-800">
                  FOTO GALERİLER ({galleries.length})
                </h3>
                <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
                  {galleries.map((g) => (
                    <div key={g.id} className="py-2.5 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold truncate">
                        {g.title} ({g.itemCount})
                      </span>
                      <button
                        type="button"
                        onClick={() => requestDeleteMedia("gallery", g.id, g.title)}
                        className="p-1 text-neutral-400 hover:text-black dark:hover:text-white cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-black uppercase tracking-widest pb-2 mb-2 border-b border-neutral-200 dark:border-neutral-800">
                  VİDEO HABERLER ({videos.length})
                </h3>
                <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
                  {videos.map((v) => (
                    <div key={v.id} className="py-2.5 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold truncate">
                        {v.title} ({v.duration})
                      </span>
                      <button
                        type="button"
                        onClick={() => requestDeleteMedia("video", v.id, v.title)}
                        className="p-1 text-neutral-400 hover:text-black dark:hover:text-white cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 7. SEKME: VEFAT & TAZİYE */}
        {activeTab === "condolences" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={handleSaveCondolence}
              className="lg:col-span-7 bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6 space-y-4"
            >
              <h2 className="text-sm font-black uppercase tracking-widest pb-3 border-b border-neutral-200 dark:border-neutral-800">
                Vefat ve Taziye İlanı Ekle
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
                    Merhum / Merhume Adı *
                  </label>
                  <input
                    type="text"
                    value={deceasedName}
                    onChange={(e) => setDeceasedName(e.target.value)}
                    className={`${inputClass} font-bold`}
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
                    Vefat Tarihi *
                  </label>
                  <input
                    type="date"
                    value={dateOfDeath}
                    onChange={(e) => setDateOfDeath(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
                    Cenaze Vakti
                  </label>
                  <input
                    type="text"
                    value={funeralTime}
                    onChange={(e) => setFuneralTime(e.target.value)}
                    placeholder="Öğle Namazı / Kilise Ayini"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
                    Defin / Mezarlık *
                  </label>
                  <input
                    type="text"
                    value={funeralAddress}
                    onChange={(e) => setFuneralAddress(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
                  Taziye Evi / Kabul Adresi *
                </label>
                <input
                  type="text"
                  value={condolenceAddress}
                  onChange={(e) => setCondolenceAddress(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
                    İletişim Yakını *
                  </label>
                  <input
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
                    İletişim Telefonu *
                  </label>
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
                  Başsağlığı Notu
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-black dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-widest cursor-pointer"
              >
                {loading ? "Kaydediliyor..." : "Taziye İlanını Yayımla"}
              </button>
            </form>

            <div className="lg:col-span-5 bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6">
              <h3 className="text-xs font-black uppercase tracking-widest pb-3 mb-3 border-b border-neutral-200 dark:border-neutral-800">
                YAYINDAKİ TAZİYE İLANLARI ({condolences.length})
              </h3>
              <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {condolences.map((c) => (
                  <div key={c.id} className="py-3 flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-black">{c.deceasedName}</h4>
                      <p className="text-[11px] text-neutral-500">{c.condolenceAddress}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => requestDeleteCondolence(c.id, c.deceasedName)}
                      className="p-1 text-neutral-400 hover:text-black dark:hover:text-white cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 8. SEKME: NÖBETÇİ ECZANELER */}
        {activeTab === "pharmacies" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={handleSavePharmacy}
              className="lg:col-span-6 bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6 space-y-4"
            >
              <h2 className="text-sm font-black uppercase tracking-widest pb-3 border-b border-neutral-200 dark:border-neutral-800">
                Yeni Eczane Ekle
              </h2>

              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
                  Eczane Adı *
                </label>
                <input
                  type="text"
                  value={pharmacyName}
                  onChange={(e) => setPharmacyName(e.target.value)}
                  className={`${inputClass} font-bold`}
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
                  Adres *
                </label>
                <input
                  type="text"
                  value={pharmacyAddress}
                  onChange={(e) => setPharmacyAddress(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1">
                  Telefon *
                </label>
                <input
                  type="tel"
                  value={pharmacyPhone}
                  onChange={(e) => setPharmacyPhone(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>

              <label className="flex items-center space-x-2 text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={pharmacyIsDuty}
                  onChange={(e) => setPharmacyIsDuty(e.target.checked)}
                  className="h-4 w-4 accent-black dark:accent-white"
                />
                <span>Bugün Nöbetçi Olarak İşaretle</span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-black dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-widest cursor-pointer"
              >
                {loading ? "Kaydediliyor..." : "Eczaneyi Kaydet"}
              </button>
            </form>

            <div className="lg:col-span-6 bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6">
              <h3 className="text-xs font-black uppercase tracking-widest pb-3 mb-3 border-b border-neutral-200 dark:border-neutral-800">
                ECZANE LİSTESİ &amp; NÖBET DURUMU ({pharmacies.length})
              </h3>
              <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {pharmacies.map((p) => (
                  <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h4 className="text-xs font-black">{p.name}</h4>
                      <p className="text-[11px] text-neutral-500 truncate">{p.address}</p>
                    </div>
                    <div className="flex items-center space-x-2 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleToggleDuty(p)}
                        className={`px-2.5 py-1 text-[10px] font-black uppercase tracking-wider border cursor-pointer ${
                          p.isDuty
                            ? "bg-black dark:bg-white text-white dark:text-black border-black dark:border-white"
                            : "border-neutral-300 dark:border-neutral-700 text-neutral-500"
                        }`}
                      >
                        {p.isDuty ? "Nöbetçi" : "Kapalı"}
                      </button>
                      <button
                        type="button"
                        onClick={() => requestDeletePharmacy(p.id, p.name)}
                        className="p-1 text-neutral-400 hover:text-black dark:hover:text-white cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 9. SEKME: ANKET & SİTE AYARLARI */}
        {activeTab === "settings" && (
          <SettingsAndPollTab
            activePoll={activePoll}
            settings={siteSettings}
            onCreatePoll={handleCreatePoll}
            onSaveSettings={handleSaveSettings}
          />
        )}

        {/* 10. SEKME: KULLANICI & ŞİFRE YÖNETİMİ */}
        {activeTab === "users" && (
          <UsersManagementTab
            isAdmin={isAdmin}
            currentUserId={session?.user?.id}
            users={usersList}
            onCreateUser={handleCreateUser}
            onChangePassword={handleChangePassword}
            onDeleteUser={requestDeleteUser}
          />
        )}
      </div>
    </div>
  );
}
