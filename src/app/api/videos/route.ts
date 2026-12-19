import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma, hasDatabaseUrl } from "@/lib/prisma";
import { getVideoNews } from "@/lib/data";
import { requireEditorialSession } from "@/lib/auth";
import { slugifyTr, buildUniqueSlug } from "@/lib/slugify";
import { supabaseMutate, isSupabaseAdminConfigured } from "@/lib/supabase-rest";
import { clampString, sanitizeUrl } from "@/lib/security";

export async function GET() {
  try {
    const videos = await getVideoNews();
    return NextResponse.json(videos);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Videolar alınamadı.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireEditorialSession();
    if (!session) {
      return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
    }

    const body = (await req.json()) as {
      title?: string;
      summary?: string;
      thumbnailUrl?: string;
      videoUrl?: string;
      duration?: string;
    };

    const title = clampString(body.title, 220);
    const thumbnailUrl = sanitizeUrl(
      body.thumbnailUrl,
      "https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?w=900&auto=format&fit=crop&q=80"
    );
    const videoUrl = sanitizeUrl(body.videoUrl, "");
    const duration = clampString(body.duration, 16) || "03:00";
    const summary = clampString(body.summary, 600);

    if (!title) {
      return NextResponse.json({ error: "Video başlığı zorunludur." }, { status: 400 });
    }
    if (body.videoUrl && !videoUrl) {
      return NextResponse.json({ error: "Geçersiz video URL adresi (yalnızca https/http)." }, { status: 400 });
    }

    let slug = slugifyTr(title);

    if (prisma && hasDatabaseUrl) {
      const existing = await prisma.videoNews.findUnique({ where: { slug }, select: { id: true } });
      if (existing) slug = buildUniqueSlug(title, Date.now().toString(36).slice(-4));

      const created = await prisma.videoNews.create({
        data: { title, slug, summary, thumbnailUrl, videoUrl, duration },
      });

      revalidatePath("/");
      revalidatePath("/video");
      return NextResponse.json(created, { status: 201 });
    }

    if (isSupabaseAdminConfigured()) {
      slug = buildUniqueSlug(title, Date.now().toString(36).slice(-4));
      const inserted = await supabaseMutate("video_news", "POST", {
        title,
        slug,
        summary,
        thumbnail_url: thumbnailUrl,
        video_url: videoUrl,
        duration,
        is_published: true,
      });

      revalidatePath("/");
      revalidatePath("/video");
      return NextResponse.json(inserted?.[0] || { title, slug }, { status: 201 });
    }

    return NextResponse.json({ error: "Veritabanı yazma anahtarı tanımlı değil." }, { status: 503 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Video haber kaydedilemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await requireEditorialSession();
    if (!session) {
      return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
    }

    const id = new URL(req.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Video kimliği (id) gerekli." }, { status: 400 });

    if (prisma && hasDatabaseUrl) {
      await prisma.videoNews.delete({ where: { id } });
      revalidatePath("/");
      revalidatePath("/video");
      return NextResponse.json({ success: true });
    }

    if (isSupabaseAdminConfigured()) {
      await supabaseMutate("video_news", "DELETE", undefined, `id=eq.${encodeURIComponent(id)}`);
      revalidatePath("/");
      revalidatePath("/video");
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Veritabanı yazma anahtarı tanımlı değil." }, { status: 503 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Video silinemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
