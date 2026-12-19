import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma, hasDatabaseUrl } from "@/lib/prisma";
import { getColumnistsWithColumns } from "@/lib/data";
import { requireEditorialSession } from "@/lib/auth";
import { slugifyTr, buildUniqueSlug } from "@/lib/slugify";
import { supabaseMutate, isSupabaseAdminConfigured } from "@/lib/supabase-rest";

export async function GET() {
  try {
    const columnists = await getColumnistsWithColumns();
    return NextResponse.json(columnists);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Köşe yazıları alınamadı.";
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
      columnistId?: string;
      title?: string;
      summary?: string;
      content?: string;
    };

    const columnistId = body.columnistId?.trim();
    const title = body.title?.trim();
    const summary = body.summary?.trim();
    const content = body.content?.trim();

    if (!columnistId || !title || !summary || !content) {
      return NextResponse.json(
        { error: "Yazar, başlık, özet ve yazı metni zorunludur." },
        { status: 400 }
      );
    }

    let slug = slugifyTr(title);

    if (prisma && hasDatabaseUrl) {
      const existing = await prisma.columnArticle.findUnique({ where: { slug }, select: { id: true } });
      if (existing) slug = buildUniqueSlug(title, Date.now().toString(36).slice(-4));

      const created = await prisma.columnArticle.create({
        data: { columnistId, title, slug, summary, content, isPublished: true },
      });

      revalidatePath("/");
      revalidatePath("/yazarlar");
      return NextResponse.json(created, { status: 201 });
    }

    if (isSupabaseAdminConfigured()) {
      slug = buildUniqueSlug(title, Date.now().toString(36).slice(-4));
      const inserted = await supabaseMutate("columns", "POST", {
        columnist_id: columnistId,
        title,
        slug,
        summary,
        content,
        is_published: true,
      });

      revalidatePath("/");
      revalidatePath("/yazarlar");
      return NextResponse.json(inserted?.[0] || { title, slug }, { status: 201 });
    }

    return NextResponse.json(
      { error: "Veritabanı yazma anahtarı tanımlı değil (.env.local)." },
      { status: 503 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Köşe yazısı kaydedilemedi.";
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
    if (!id) {
      return NextResponse.json({ error: "Yazı kimliği (id) gerekli." }, { status: 400 });
    }

    if (prisma && hasDatabaseUrl) {
      await prisma.columnArticle.delete({ where: { id } });
      revalidatePath("/");
      revalidatePath("/yazarlar");
      return NextResponse.json({ success: true });
    }

    if (isSupabaseAdminConfigured()) {
      await supabaseMutate("columns", "DELETE", undefined, `id=eq.${encodeURIComponent(id)}`);
      revalidatePath("/");
      revalidatePath("/yazarlar");
      return NextResponse.json({ success: true });
    }

    return NextResponse.json(
      { error: "Veritabanı yazma anahtarı tanımlı değil (.env.local)." },
      { status: 503 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Köşe yazısı silinemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
