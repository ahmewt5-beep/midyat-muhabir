import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma, hasDatabaseUrl } from "@/lib/prisma";
import { getColumnistsWithColumns } from "@/lib/data";
import { requireEditorialSession } from "@/lib/auth";
import { slugifyTr, buildUniqueSlug } from "@/lib/slugify";
import { clampString, sanitizeUrl, isValidEmail } from "@/lib/security";
import { supabaseMutate, isSupabaseAdminConfigured } from "@/lib/supabase-rest";

export async function GET() {
  try {
    const columnists = await getColumnistsWithColumns();
    return NextResponse.json(columnists);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Yazarlar alınamadı.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireEditorialSession();
    if (!session) return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });

    const body = (await req.json()) as {
      name?: string;
      columnName?: string;
      roleTitle?: string;
      avatarUrl?: string;
      bio?: string;
      email?: string;
    };

    const name = clampString(body.name, 80);
    const columnName = clampString(body.columnName, 80);
    const roleTitle = clampString(body.roleTitle, 100) || "Köşe Yazarı";
    const bio = clampString(body.bio, 600);
    const avatarUrl = sanitizeUrl(
      body.avatarUrl,
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop&q=80"
    );
    const email = clampString(body.email, 254).toLowerCase();

    if (!name || !columnName || !bio) {
      return NextResponse.json(
        { error: "Yazar adı, köşe adı ve biyografi zorunludur." },
        { status: 400 }
      );
    }

    if (email && !isValidEmail(email)) {
      return NextResponse.json({ error: "Geçersiz e-posta adresi." }, { status: 400 });
    }

    let slug = slugifyTr(name);

    if (prisma && hasDatabaseUrl) {
      const existing = await prisma.columnist.findUnique({ where: { slug }, select: { id: true } });
      if (existing) slug = buildUniqueSlug(name, Date.now().toString(36).slice(-4));

      const created = await prisma.columnist.create({
        data: {
          name,
          slug,
          columnName,
          roleTitle,
          avatarUrl,
          bio,
          email: email || null,
        },
      });
      revalidatePath("/");
      revalidatePath("/yazarlar");
      return NextResponse.json(created, { status: 201 });
    }

    if (isSupabaseAdminConfigured()) {
      slug = buildUniqueSlug(name, Date.now().toString(36).slice(-4));
      const inserted = await supabaseMutate("columnists", "POST", {
        name,
        slug,
        column_name: columnName,
        role_title: roleTitle,
        avatar_url: avatarUrl,
        bio,
        email: email || null,
        is_active: true,
      });
      revalidatePath("/");
      revalidatePath("/yazarlar");
      return NextResponse.json(inserted?.[0] || { name, slug }, { status: 201 });
    }

    return NextResponse.json({ error: "Veritabanı yazma anahtarı tanımlı değil." }, { status: 503 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Yazar eklenemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await requireEditorialSession();
    if (!session) return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });

    const id = new URL(req.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Yazar id gerekli." }, { status: 400 });

    if (prisma && hasDatabaseUrl) {
      await prisma.columnist.delete({ where: { id } });
      revalidatePath("/");
      revalidatePath("/yazarlar");
      return NextResponse.json({ success: true });
    }

    if (isSupabaseAdminConfigured()) {
      await supabaseMutate("columnists", "DELETE", undefined, `id=eq.${encodeURIComponent(id)}`);
      revalidatePath("/");
      revalidatePath("/yazarlar");
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Veritabanı yazma anahtarı tanımlı değil." }, { status: 503 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Yazar silinemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
