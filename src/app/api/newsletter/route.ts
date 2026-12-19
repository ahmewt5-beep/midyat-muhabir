import { NextResponse } from "next/server";
import { prisma, hasDatabaseUrl } from "@/lib/prisma";
import { requireEditorialSession } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { clampString, isValidEmail } from "@/lib/security";
import { supabaseSelect, supabaseMutate, isSupabaseAdminConfigured } from "@/lib/supabase-rest";

export async function GET() {
  try {
    const session = await requireEditorialSession();
    if (!session) return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });

    if (prisma && hasDatabaseUrl) {
      const count = await prisma.newsletterSubscriber.count({ where: { isActive: true } });
      return NextResponse.json({ count });
    }

    if (isSupabaseAdminConfigured()) {
      const rows = await supabaseSelect<{ id: string }>(
        "newsletter_subscribers",
        "select=id&is_active=eq.true",
        { revalidate: 0, useServiceRole: true }
      );
      return NextResponse.json({ count: rows?.length ?? 0 });
    }

    return NextResponse.json({ count: 0 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Abone sayısı alınamadı.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`newsletter:${ip}`, 5, 15 * 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Çok fazla deneme yaptınız. Lütfen biraz sonra tekrar deneyin." },
        { status: 429 }
      );
    }

    const body = (await req.json()) as { email?: string; website?: string };
    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json({ success: true }, { status: 201 });
    }

    const email = clampString(body.email, 254).toLowerCase();
    if (!isValidEmail(email)) {
      return NextResponse.json({ error: "Lütfen geçerli bir e-posta adresi girin." }, { status: 400 });
    }

    if (prisma && hasDatabaseUrl) {
      await prisma.newsletterSubscriber.upsert({
        where: { email },
        update: { isActive: true },
        create: { email, isActive: true },
      });
      return NextResponse.json({ success: true, message: "Sabah bültenine kaydınız tamamlandı." }, { status: 201 });
    }

    if (isSupabaseAdminConfigured()) {
      try {
        await supabaseMutate("newsletter_subscribers", "POST", { email, is_active: true });
      } catch {
        // Zaten kayıtlıysa başarı dön
      }
      return NextResponse.json({ success: true, message: "Sabah bültenine kaydınız tamamlandı." }, { status: 201 });
    }

    return NextResponse.json({ success: true, message: "Bülten kaydınız alındı." }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Abonelik tamamlanamadı.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
