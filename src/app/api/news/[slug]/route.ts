import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma, hasDatabaseUrl } from "@/lib/prisma";
import { getNewsBySlug } from "@/lib/data";
import { requireEditorialSession } from "@/lib/auth";
import { findCategoryByNameOrSlug } from "@/lib/site-config";
import { supabaseMutate, isSupabaseAdminConfigured } from "@/lib/supabase-rest";
import { clampString, sanitizeUrl } from "@/lib/security";
import type { HeadlineType } from "@/lib/mock-data";

type RouteParams = {
  params: Promise<{ slug: string }>;
};

const VALID_HEADLINES = new Set<HeadlineType>(["MAIN", "SURMANSET", "FLASH", "NORMAL"]);

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const { slug } = await params;
    const article = await getNewsBySlug(slug);

    if (!article) {
      return NextResponse.json({ error: "Haber bulunamadı." }, { status: 404 });
    }

    return NextResponse.json(article);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Haber getirilemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const session = await requireEditorialSession();
    if (!session) {
      return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
    }

    const { slug } = await params;
    const body = (await request.json()) as {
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

    const matchedCat = body.category ? findCategoryByNameOrSlug(body.category) : null;
    const headlineType =
      body.headlineType && VALID_HEADLINES.has(body.headlineType as HeadlineType)
        ? (body.headlineType as HeadlineType)
        : undefined;

    const tags = Array.isArray(body.tags)
      ? body.tags.map((t) => clampString(t, 40)).filter(Boolean).slice(0, 15)
      : typeof body.tags === "string"
      ? body.tags
          .split(",")
          .map((t) => clampString(t, 40))
          .filter(Boolean)
          .slice(0, 15)
      : undefined;

    const cleanTitle = body.title ? clampString(body.title, 260) : undefined;
    const cleanSummary = body.summary ? clampString(body.summary, 600) : undefined;
    const cleanContent = body.content ? clampString(body.content, 40000) : undefined;
    const cleanImageUrl = body.imageUrl ? sanitizeUrl(body.imageUrl, "") || undefined : undefined;
    const cleanAgency = body.agency ? clampString(body.agency, 80) : undefined;
    const cleanAuthor = body.authorName ? clampString(body.authorName, 100) : undefined;
    const cleanOrder =
      typeof body.displayOrder === "number" && Number.isFinite(body.displayOrder)
        ? Math.max(0, Math.min(999, Math.trunc(body.displayOrder)))
        : undefined;

    if (prisma && hasDatabaseUrl) {
      const updated = await prisma.news.update({
        where: { slug },
        data: {
          ...(cleanTitle ? { title: cleanTitle } : {}),
          ...(cleanSummary ? { summary: cleanSummary } : {}),
          ...(cleanContent ? { content: cleanContent } : {}),
          ...(cleanImageUrl ? { imageUrl: cleanImageUrl } : {}),
          ...(matchedCat ? { category: matchedCat.name, categorySlug: matchedCat.slug } : {}),
          ...(headlineType ? { headlineType } : {}),
          ...(cleanAgency ? { agency: cleanAgency } : {}),
          ...(cleanAuthor ? { authorName: cleanAuthor } : {}),
          ...(tags ? { tags } : {}),
          ...(body.isPublished !== undefined ? { isPublished: Boolean(body.isPublished) } : {}),
          ...(cleanOrder !== undefined ? { displayOrder: cleanOrder } : {}),
        },
      });

      revalidatePath("/");
      revalidatePath("/haberler");
      revalidatePath(`/haberler/${slug}`);
      revalidatePath(`/kategori/${updated.categorySlug}`);
      revalidatePath("/rss.xml");
      revalidatePath("/news-sitemap.xml");

      return NextResponse.json({
        id: updated.id,
        title: updated.title,
        slug: updated.slug,
        summary: updated.summary,
        content: updated.content,
        imageUrl: updated.imageUrl,
        category: updated.category,
        categorySlug: updated.categorySlug,
        headlineType: updated.headlineType,
        order: updated.displayOrder,
        agency: updated.agency,
        author: { name: updated.authorName },
        tags: updated.tags,
        views: updated.views,
        isPublished: updated.isPublished,
        createdAt: updated.publishedAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      });
    }

    if (isSupabaseAdminConfigured()) {
      const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (cleanTitle) payload.title = cleanTitle;
      if (cleanSummary) payload.summary = cleanSummary;
      if (cleanContent) payload.content = cleanContent;
      if (cleanImageUrl) payload.image_url = cleanImageUrl;
      if (matchedCat) {
        payload.category = matchedCat.name;
        payload.category_slug = matchedCat.slug;
      }
      if (headlineType) payload.headline_type = headlineType;
      if (cleanAgency) payload.agency = cleanAgency;
      if (cleanAuthor) payload.author_name = cleanAuthor;
      if (tags) payload.tags = tags;
      if (body.isPublished !== undefined) payload.is_published = Boolean(body.isPublished);
      if (cleanOrder !== undefined) payload.display_order = cleanOrder;

      await supabaseMutate("news", "PATCH", payload, `slug=eq.${encodeURIComponent(slug)}`);

      revalidatePath("/");
      revalidatePath("/haberler");
      revalidatePath(`/haberler/${slug}`);
      revalidatePath("/rss.xml");
      revalidatePath("/news-sitemap.xml");
      return NextResponse.json({ success: true });
    }

    return NextResponse.json(
      { error: "Veritabanı yazma anahtarı tanımlı değil (.env.local)." },
      { status: 503 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Haber güncellenemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  try {
    const session = await requireEditorialSession();
    if (!session) {
      return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
    }

    const { slug } = await params;

    if (prisma && hasDatabaseUrl) {
      const deleted = await prisma.news.delete({ where: { slug } });
      revalidatePath("/");
      revalidatePath("/haberler");
      revalidatePath(`/kategori/${deleted.categorySlug}`);
      return NextResponse.json({ success: true, slug: deleted.slug });
    }

    if (isSupabaseAdminConfigured()) {
      await supabaseMutate("news", "DELETE", undefined, `slug=eq.${encodeURIComponent(slug)}`);
      revalidatePath("/");
      revalidatePath("/haberler");
      return NextResponse.json({ success: true, slug });
    }

    return NextResponse.json(
      { error: "Veritabanı yazma anahtarı tanımlı değil (.env.local)." },
      { status: 503 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Haber silinemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
