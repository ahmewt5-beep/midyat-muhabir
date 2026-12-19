import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma, hasDatabaseUrl } from "@/lib/prisma";
import { getPublishedNews } from "@/lib/data";
import { requireEditorialSession } from "@/lib/auth";
import { findCategoryByNameOrSlug } from "@/lib/site-config";
import { slugifyTr, buildUniqueSlug } from "@/lib/slugify";
import { pingGoogleIndexing } from "@/lib/google-ping";
import { supabaseMutate, isSupabaseAdminConfigured } from "@/lib/supabase-rest";
import { clampString, sanitizeUrl } from "@/lib/security";
import type { HeadlineType } from "@/lib/mock-data";

const VALID_HEADLINES = new Set<HeadlineType>(["MAIN", "SURMANSET", "FLASH", "NORMAL"]);

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const includeAll = url.searchParams.get("all") === "true";

    if (includeAll) {
      const session = await requireEditorialSession();
      if (!session) {
        return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
      }
    }

    const news = await getPublishedNews({
      includeUnpublished: includeAll,
      limit: 100,
    });
    return NextResponse.json(news);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Haberler alınamadı.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireEditorialSession();
    if (!session) {
      return NextResponse.json({ error: "Bu işlem için editör yetkisi gereklidir." }, { status: 401 });
    }

    const body = (await req.json()) as {
      title?: string;
      summary?: string;
      content?: string;
      imageUrl?: string;
      category?: string;
      headlineType?: string;
      agency?: string;
      authorName?: string;
      tags?: string[] | string;
      isPublished?: boolean;
      displayOrder?: number;
    };

    const title = clampString(body.title, 220);
    const summary = clampString(body.summary, 600);
    const content = clampString(body.content, 50_000);

    if (!title || !summary || !content) {
      return NextResponse.json(
        { error: "Başlık, spot (özet) ve haber içeriği zorunludur." },
        { status: 400 }
      );
    }

    const matchedCat = findCategoryByNameOrSlug(body.category || "Gündem");
    const headlineType: HeadlineType = VALID_HEADLINES.has(body.headlineType as HeadlineType)
      ? (body.headlineType as HeadlineType)
      : "NORMAL";

    const tags = (
      Array.isArray(body.tags)
        ? body.tags.map((t) => clampString(t, 40)).filter(Boolean)
        : typeof body.tags === "string"
        ? body.tags
            .split(",")
            .map((t) => clampString(t, 40))
            .filter(Boolean)
        : []
    ).slice(0, 15);

    const imageUrl = sanitizeUrl(
      body.imageUrl,
      "https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=1200&auto=format&fit=crop&q=80"
    );

    const agency = clampString(body.agency, 60) || "Özel Haber";
    const authorName = clampString(body.authorName, 80) || session.user.name || "Midyat Muhabir Masası";
    const isPublished = body.isPublished !== undefined ? Boolean(body.isPublished) : true;
    const displayOrder =
      typeof body.displayOrder === "number" && Number.isFinite(body.displayOrder)
        ? Math.max(0, Math.min(999, Math.round(body.displayOrder)))
        : 0;

    let slug = slugifyTr(title);

    if (prisma && hasDatabaseUrl) {
      const existing = await prisma.news.findUnique({ where: { slug }, select: { id: true } });
      if (existing) {
        slug = buildUniqueSlug(title, Date.now().toString(36).slice(-4));
      }

      const dbAuthor = session.user.email
        ? await prisma.user.findUnique({ where: { email: session.user.email }, select: { id: true } })
        : null;

      const created = await prisma.news.create({
        data: {
          title,
          slug,
          summary,
          content,
          imageUrl,
          category: matchedCat.name,
          categorySlug: matchedCat.slug,
          headlineType,
          displayOrder,
          agency,
          authorName,
          authorId: dbAuthor?.id ?? null,
          tags,
          isPublished,
        },
      });

      revalidatePath("/");
      revalidatePath("/haberler");
      revalidatePath(`/kategori/${matchedCat.slug}`);

      const baseUrl = process.env.NEXTAUTH_URL || "https://midyatmuhabir.com";
      await pingGoogleIndexing(`${baseUrl}/haberler/${created.slug}`);

      return NextResponse.json(
        {
          id: created.id,
          title: created.title,
          slug: created.slug,
          summary: created.summary,
          content: created.content,
          imageUrl: created.imageUrl,
          category: created.category,
          categorySlug: created.categorySlug,
          headlineType: created.headlineType,
          order: created.displayOrder,
          agency: created.agency,
          author: { name: created.authorName },
          tags: created.tags,
          views: created.views,
          isPublished: created.isPublished,
          createdAt: created.publishedAt.toISOString(),
        },
        { status: 201 }
      );
    }

    if (isSupabaseAdminConfigured()) {
      slug = buildUniqueSlug(title, Date.now().toString(36).slice(-4));
      const inserted = await supabaseMutate<Record<string, unknown>>("news", "POST", {
        title,
        slug,
        summary,
        content,
        image_url: imageUrl,
        category: matchedCat.name,
        category_slug: matchedCat.slug,
        headline_type: headlineType,
        display_order: displayOrder,
        agency,
        author_name: authorName,
        tags,
        is_published: isPublished,
      });

      revalidatePath("/");
      revalidatePath("/haberler");
      revalidatePath(`/kategori/${matchedCat.slug}`);
      revalidatePath("/rss.xml");
      revalidatePath("/news-sitemap.xml");

      const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXTAUTH_URL || "https://midyatmuhabir.com";
      await pingGoogleIndexing(`${baseUrl.replace(/\/$/, "")}/haberler/${slug}`);

      const row = inserted?.[0];
      return NextResponse.json(
        {
          id: String(row?.id || `news_${Date.now()}`),
          title,
          slug,
          summary,
          content,
          imageUrl,
          category: matchedCat.name,
          categorySlug: matchedCat.slug,
          headlineType,
          order: displayOrder,
          agency,
          author: { name: authorName },
          tags,
          views: 0,
          isPublished,
          createdAt: new Date().toISOString(),
        },
        { status: 201 }
      );
    }

    return NextResponse.json(
      {
        error:
          "Veritabanı yazma anahtarı tanımlı değil. Lütfen .env.local dosyasına DATABASE_URL veya SUPABASE_SERVICE_ROLE_KEY ekleyin.",
      },
      { status: 503 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Haber kaydedilemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
