import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma, hasDatabaseUrl } from "@/lib/prisma";
import { getAllAdBanners } from "@/lib/data";
import { requireEditorialSession } from "@/lib/auth";
import { clampString, sanitizeUrl } from "@/lib/security";
import {
  supabaseSelect,
  supabaseMutate,
  isSupabaseAdminConfigured,
} from "@/lib/supabase-rest";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function GET() {
  try {
    const ads = await getAllAdBanners();
    return NextResponse.json(ads);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Reklamlar alınamadı.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// Reklam güncelleme (Admin) veya tıklama sayacı (Public action: "click")
export async function PATCH(req: Request) {
  try {
    const body = (await req.json()) as {
      action?: string;
      id?: string;
      title?: string;
      imageUrl?: string;
      targetUrl?: string;
      isActive?: boolean;
    };

    if (!body.id) {
      return NextResponse.json({ error: "Reklam id gerekli." }, { status: 400 });
    }

    // Public reklam tıklama sayacı (rate limited)
    if (body.action === "click") {
      const ip = getClientIp(req);
      const rl = checkRateLimit(`adclick:${ip}:${body.id}`, 5, 60_000);
      if (!rl.allowed) return NextResponse.json({ ok: true });

      if (prisma && hasDatabaseUrl) {
        await prisma.adBanner.update({
          where: { id: body.id },
          data: { clicks: { increment: 1 } },
        });
      } else if (isSupabaseAdminConfigured()) {
        const rows = await supabaseSelect<{ clicks?: number }>(
          "ad_banners",
          `select=clicks&id=eq.${encodeURIComponent(body.id)}&limit=1`,
          { revalidate: 0, useServiceRole: true }
        );
        const currentClicks = rows?.[0]?.clicks ?? 0;
        await supabaseMutate(
          "ad_banners",
          "PATCH",
          { clicks: currentClicks + 1 },
          `id=eq.${encodeURIComponent(body.id)}`
        );
      }
      return NextResponse.json({ ok: true });
    }

    // Admin reklam düzenleme
    const session = await requireEditorialSession();
    if (!session) return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });

    const title = body.title !== undefined ? clampString(body.title, 120) : undefined;
    const imageUrl = body.imageUrl !== undefined ? sanitizeUrl(body.imageUrl, "") : undefined;
    const targetUrl =
      body.targetUrl !== undefined ? sanitizeUrl(body.targetUrl, "/kunye#reklam") : undefined;

    if (prisma && hasDatabaseUrl) {
      const updated = await prisma.adBanner.update({
        where: { id: body.id },
        data: {
          ...(title !== undefined ? { title } : {}),
          ...(imageUrl !== undefined ? { imageUrl } : {}),
          ...(targetUrl !== undefined ? { targetUrl } : {}),
          ...(typeof body.isActive === "boolean" ? { isActive: body.isActive } : {}),
        },
      });
      revalidatePath("/");
      revalidatePath("/haberler");
      return NextResponse.json(updated);
    }

    if (isSupabaseAdminConfigured()) {
      const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (title !== undefined) payload.title = title;
      if (imageUrl !== undefined) payload.image_url = imageUrl;
      if (targetUrl !== undefined) payload.target_url = targetUrl;
      if (typeof body.isActive === "boolean") payload.is_active = body.isActive;

      await supabaseMutate("ad_banners", "PATCH", payload, `id=eq.${encodeURIComponent(body.id)}`);
      revalidatePath("/");
      revalidatePath("/haberler");
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Veritabanı yazma anahtarı tanımlı değil." }, { status: 503 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Reklam güncellenemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
