import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions, requireEditorialSession } from "@/lib/auth";
import { prisma, hasDatabaseUrl } from "@/lib/prisma";
import { getApprovedComments } from "@/lib/data";
import { supabaseSelect, supabaseMutate, isSupabaseAdminConfigured } from "@/lib/supabase-rest";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { clampString, isValidEmail } from "@/lib/security";

interface RawSupabaseComment {
  id: string;
  news_id: string | null;
  column_id: string | null;
  author_name: string;
  author_email: string;
  content: string;
  is_approved: boolean;
  created_at: string;
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const all = url.searchParams.get("all") === "true";

    // Editör moderasyon kuyruğu
    if (all) {
      const session = await requireEditorialSession();
      if (!session) {
        return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
      }

      if (prisma && hasDatabaseUrl) {
        const rows = await prisma.comment.findMany({
          orderBy: [{ isApproved: "asc" }, { createdAt: "desc" }],
          take: 150,
        });
        return NextResponse.json(
          rows.map((r) => ({
            id: r.id,
            newsId: r.newsId,
            columnId: r.columnId,
            authorName: r.authorName,
            authorEmail: r.authorEmail,
            content: r.content,
            isApproved: r.isApproved,
            createdAt: r.createdAt.toISOString(),
          }))
        );
      }

      if (isSupabaseAdminConfigured()) {
        const rows = await supabaseSelect<RawSupabaseComment>(
          "comments",
          "select=*&order=is_approved.asc,created_at.desc&limit=150",
          { revalidate: 0, useServiceRole: true }
        );
        return NextResponse.json(
          (rows || []).map((r) => ({
            id: r.id,
            newsId: r.news_id,
            columnId: r.column_id,
            authorName: r.author_name,
            authorEmail: r.author_email,
            content: r.content,
            isApproved: r.is_approved,
            createdAt: r.created_at,
          }))
        );
      }

      return NextResponse.json([]);
    }

    const newsId = url.searchParams.get("newsId") || undefined;
    const columnId = url.searchParams.get("columnId") || undefined;
    if (!newsId && !columnId) return NextResponse.json([]);
    const comments = await getApprovedComments({ newsId, columnId });
    return NextResponse.json(comments);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Yorumlar alınamadı.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`comment:${ip}`, 5, 10 * 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Çok sık yorum gönderdiniz. Lütfen birkaç dakika bekleyin." },
        { status: 429 }
      );
    }

    const session = await getServerSession(authOptions);
    const body = (await req.json()) as {
      newsId?: string;
      columnId?: string;
      authorName?: string;
      authorEmail?: string;
      content?: string;
      website?: string; // Honeypot
    };

    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json({ id: "ok", isApproved: false }, { status: 201 });
    }

    const newsId = body.newsId?.trim() || null;
    const columnId = body.columnId?.trim() || null;
    const content = clampString(body.content, 1200);

    if ((!newsId && !columnId) || (newsId && columnId) || content.length < 3) {
      return NextResponse.json(
        { error: "Geçerli bir içerik ve en az 3 karakterlik yorum metni gereklidir." },
        { status: 400 }
      );
    }

    const authorName = clampString(session?.user?.name || body.authorName, 80);
    const authorEmail = clampString(session?.user?.email || body.authorEmail, 254).toLowerCase();

    if (!authorName || !isValidEmail(authorEmail)) {
      return NextResponse.json({ error: "Geçerli ad soyad ve e-posta adresi zorunludur." }, { status: 400 });
    }

    // Üretimde her yorum editör onayına düşer
    const isApproved = process.env.NODE_ENV !== "production";

    if (prisma && hasDatabaseUrl) {
      const created = await prisma.comment.create({
        data: { newsId, columnId, authorName, authorEmail, content, isApproved },
      });
      return NextResponse.json(created, { status: 201 });
    }

    if (isSupabaseAdminConfigured()) {
      const inserted = await supabaseMutate("comments", "POST", {
        news_id: newsId,
        column_id: columnId,
        author_name: authorName,
        author_email: authorEmail,
        content,
        is_approved: isApproved,
      });
      return NextResponse.json(inserted?.[0] || { authorName, content, isApproved }, { status: 201 });
    }

    return NextResponse.json(
      {
        id: `local_${Date.now()}`,
        authorName,
        content,
        isApproved: false,
        message: "Yorumunuz alındı.",
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Yorum gönderilemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await requireEditorialSession();
    if (!session) {
      return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
    }

    const body = (await req.json()) as { id?: string; isApproved?: boolean };
    if (!body.id || typeof body.isApproved !== "boolean") {
      return NextResponse.json({ error: "Geçersiz parametre." }, { status: 400 });
    }

    if (prisma && hasDatabaseUrl) {
      const updated = await prisma.comment.update({
        where: { id: body.id },
        data: { isApproved: body.isApproved },
      });
      revalidatePath("/haberler");
      revalidatePath("/yazarlar");
      return NextResponse.json(updated);
    }

    if (isSupabaseAdminConfigured()) {
      await supabaseMutate(
        "comments",
        "PATCH",
        { is_approved: body.isApproved },
        `id=eq.${encodeURIComponent(body.id)}`
      );
      revalidatePath("/haberler");
      revalidatePath("/yazarlar");
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Veritabanı yazma anahtarı tanımlı değil." }, { status: 503 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Yorum güncellenemedi.";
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
    if (!id) return NextResponse.json({ error: "Yorum id gerekli." }, { status: 400 });

    if (prisma && hasDatabaseUrl) {
      await prisma.comment.delete({ where: { id } });
      revalidatePath("/haberler");
      return NextResponse.json({ success: true });
    }

    if (isSupabaseAdminConfigured()) {
      await supabaseMutate("comments", "DELETE", undefined, `id=eq.${encodeURIComponent(id)}`);
      revalidatePath("/haberler");
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Veritabanı yazma anahtarı tanımlı değil." }, { status: 503 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Yorum silinemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
