import { NextResponse } from "next/server";
import { prisma, hasDatabaseUrl } from "@/lib/prisma";
import { requireEditorialSession } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { clampString, sanitizeUrl, isValidEmail } from "@/lib/security";
import { supabaseSelect, supabaseMutate, isSupabaseAdminConfigured } from "@/lib/supabase-rest";

interface RawSupabaseTip {
  id: string;
  sender_name: string;
  sender_phone: string | null;
  sender_email: string | null;
  location: string | null;
  title: string;
  description: string;
  image_url: string | null;
  status: string;
  created_at: string;
}

const VALID_STATUSES = new Set(["NEW", "REVIEWED", "PUBLISHED", "ARCHIVED"]);

export async function GET() {
  try {
    const session = await requireEditorialSession();
    if (!session) return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });

    if (prisma && hasDatabaseUrl) {
      const rows = await prisma.citizenTip.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
      });
      return NextResponse.json(
        rows.map((r) => ({
          id: r.id,
          senderName: r.senderName,
          senderPhone: r.senderPhone,
          senderEmail: r.senderEmail,
          location: r.location,
          title: r.title,
          description: r.description,
          imageUrl: r.imageUrl,
          status: r.status,
          createdAt: r.createdAt.toISOString(),
        }))
      );
    }

    if (isSupabaseAdminConfigured()) {
      const rows = await supabaseSelect<RawSupabaseTip>(
        "citizen_tips",
        "select=*&order=created_at.desc&limit=100",
        { revalidate: 0, useServiceRole: true }
      );
      return NextResponse.json(
        (rows || []).map((r) => ({
          id: r.id,
          senderName: r.sender_name,
          senderPhone: r.sender_phone,
          senderEmail: r.sender_email,
          location: r.location,
          title: r.title,
          description: r.description,
          imageUrl: r.image_url,
          status: r.status,
          createdAt: r.created_at,
        }))
      );
    }

    return NextResponse.json([]);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "İhbarlar alınamadı.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`tip:${ip}`, 4, 15 * 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Çok sık ihbar gönderdiniz. Lütfen daha sonra tekrar deneyin." },
        { status: 429 }
      );
    }

    const body = (await req.json()) as {
      senderName?: string;
      senderPhone?: string;
      senderEmail?: string;
      location?: string;
      title?: string;
      description?: string;
      imageUrl?: string;
      website?: string; // Honeypot
    };

    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json({ success: true }, { status: 201 });
    }

    const senderName = clampString(body.senderName, 80);
    const senderPhone = clampString(body.senderPhone, 30) || null;
    const senderEmail = clampString(body.senderEmail, 254).toLowerCase() || null;
    const location = clampString(body.location, 120) || null;
    const title = clampString(body.title, 180);
    const description = clampString(body.description, 4000);
    const imageUrl = sanitizeUrl(body.imageUrl, "") || null;

    if (!senderName || !title || description.length < 15) {
      return NextResponse.json(
        { error: "Ad soyad, ihbar başlığı ve en az 15 karakterlik olay açıklaması zorunludur." },
        { status: 400 }
      );
    }

    if (senderEmail && !isValidEmail(senderEmail)) {
      return NextResponse.json({ error: "Geçersiz e-posta adresi." }, { status: 400 });
    }

    if (prisma && hasDatabaseUrl) {
      const created = await prisma.citizenTip.create({
        data: {
          senderName,
          senderPhone,
          senderEmail,
          location,
          title,
          description,
          imageUrl,
          status: "NEW",
        },
      });
      return NextResponse.json({ id: created.id, success: true }, { status: 201 });
    }

    if (isSupabaseAdminConfigured()) {
      const inserted = await supabaseMutate<{ id: string }>("citizen_tips", "POST", {
        sender_name: senderName,
        sender_phone: senderPhone,
        sender_email: senderEmail,
        location,
        title,
        description,
        image_url: imageUrl,
        status: "NEW",
      });
      return NextResponse.json({ id: inserted?.[0]?.id, success: true }, { status: 201 });
    }

    return NextResponse.json(
      {
        id: `tip_${Date.now()}`,
        success: true,
        message: "İhbarınız alındı. Yazı işleri ekibimiz en kısa sürede inceleyecektir.",
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "İhbar gönderilemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await requireEditorialSession();
    if (!session) return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });

    const body = (await req.json()) as { id?: string; status?: string };
    if (!body.id || !body.status || !VALID_STATUSES.has(body.status)) {
      return NextResponse.json({ error: "Geçersiz ihbar durumu." }, { status: 400 });
    }

    if (prisma && hasDatabaseUrl) {
      await prisma.citizenTip.update({ where: { id: body.id }, data: { status: body.status } });
      return NextResponse.json({ success: true });
    }

    if (isSupabaseAdminConfigured()) {
      await supabaseMutate(
        "citizen_tips",
        "PATCH",
        { status: body.status },
        `id=eq.${encodeURIComponent(body.id)}`
      );
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Veritabanı yazma anahtarı tanımlı değil." }, { status: 503 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "İhbar güncellenemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await requireEditorialSession();
    if (!session) return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });

    const id = new URL(req.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "İhbar id gerekli." }, { status: 400 });

    if (prisma && hasDatabaseUrl) {
      await prisma.citizenTip.delete({ where: { id } });
      return NextResponse.json({ success: true });
    }

    if (isSupabaseAdminConfigured()) {
      await supabaseMutate("citizen_tips", "DELETE", undefined, `id=eq.${encodeURIComponent(id)}`);
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Veritabanı yazma anahtarı tanımlı değil." }, { status: 503 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "İhbar silinemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
