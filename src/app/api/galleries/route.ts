import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma, hasDatabaseUrl } from "@/lib/prisma";
import { getPhotoGalleries } from "@/lib/data";
import { requireEditorialSession } from "@/lib/auth";
import { slugifyTr, buildUniqueSlug } from "@/lib/slugify";
import { supabaseMutate, isSupabaseAdminConfigured } from "@/lib/supabase-rest";
import { clampString, sanitizeUrl } from "@/lib/security";

export async function GET() {
  try {
    const galleries = await getPhotoGalleries();
    return NextResponse.json(galleries);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Galeriler alınamadı.";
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
      description?: string;
      coverImage?: string;
      photos?: { url: string; caption: string }[];
    };

    const title = clampString(body.title, 220);
    const coverImage = sanitizeUrl(body.coverImage, "");
    const description = clampString(body.description, 800);

    if (!title || !coverImage) {
      return NextResponse.json({ error: "Galeri başlığı ve geçerli kapak görseli zorunludur." }, { status: 400 });
    }

    const sanitizedPhotos = (body.photos || [])
      .map((p) => ({
        url: sanitizeUrl(p.url, ""),
        caption: clampString(p.caption, 240) || title,
      }))
      .filter((p) => p.url)
      .slice(0, 40);

    const photos =
      sanitizedPhotos.length > 0 ? sanitizedPhotos : [{ url: coverImage, caption: title }];

    let slug = slugifyTr(title);

    if (prisma && hasDatabaseUrl) {
      const existing = await prisma.photoGallery.findUnique({ where: { slug }, select: { id: true } });
      if (existing) slug = buildUniqueSlug(title, Date.now().toString(36).slice(-4));

      const created = await prisma.photoGallery.create({
        data: {
          title,
          slug,
          description,
          coverImage,
          photos: {
            create: photos.map((p, idx) => ({
              imageUrl: p.url.trim(),
              caption: p.caption?.trim() || title,
              sortOrder: idx + 1,
            })),
          },
        },
        include: { photos: true },
      });

      revalidatePath("/");
      revalidatePath("/galeri");
      return NextResponse.json(created, { status: 201 });
    }

    if (isSupabaseAdminConfigured()) {
      slug = buildUniqueSlug(title, Date.now().toString(36).slice(-4));
      const inserted = await supabaseMutate<{ id: string }>("photo_galleries", "POST", {
        title,
        slug,
        description,
        cover_image: coverImage,
        is_published: true,
      });

      const galleryId = inserted?.[0]?.id;
      if (galleryId) {
        for (let i = 0; i < photos.length; i++) {
          await supabaseMutate("gallery_photos", "POST", {
            gallery_id: galleryId,
            image_url: photos[i].url.trim(),
            caption: photos[i].caption?.trim() || title,
            sort_order: i + 1,
          });
        }
      }

      revalidatePath("/");
      revalidatePath("/galeri");
      return NextResponse.json({ id: galleryId, title, slug }, { status: 201 });
    }

    return NextResponse.json(
      { error: "Veritabanı yazma anahtarı tanımlı değil (.env.local)." },
      { status: 503 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Foto galeri kaydedilemedi.";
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
    if (!id) return NextResponse.json({ error: "Galeri kimliği (id) gerekli." }, { status: 400 });

    if (prisma && hasDatabaseUrl) {
      await prisma.photoGallery.delete({ where: { id } });
      revalidatePath("/");
      revalidatePath("/galeri");
      return NextResponse.json({ success: true });
    }

    if (isSupabaseAdminConfigured()) {
      await supabaseMutate("photo_galleries", "DELETE", undefined, `id=eq.${encodeURIComponent(id)}`);
      revalidatePath("/");
      revalidatePath("/galeri");
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Veritabanı yazma anahtarı tanımlı değil." }, { status: 503 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Galeri silinemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
