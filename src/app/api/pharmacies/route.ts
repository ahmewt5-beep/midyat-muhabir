import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma, hasDatabaseUrl } from "@/lib/prisma";
import { getPharmacies } from "@/lib/data";
import { requireEditorialSession } from "@/lib/auth";
import { updateDutyPharmaciesInDb } from "@/lib/pharmacy-scraper";
import { supabaseMutate, isSupabaseAdminConfigured } from "@/lib/supabase-rest";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const all = url.searchParams.get("all") === "true";
    const pharmacies = await getPharmacies(!all);
    return NextResponse.json(pharmacies);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Eczaneler alınamadı.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const url = new URL(req.url);
    const cronKey = url.searchParams.get("key");

    // 1. Otomatik Cron Tetikleyici (Sadece CRON_SECRET tanımlı ve eşleşiyorsa)
    if (cronKey !== null) {
      const expectedKey = process.env.CRON_SECRET;
      if (!expectedKey || cronKey !== expectedKey) {
        return NextResponse.json({ error: "Yetkisiz cron isteği." }, { status: 401 });
      }
      await updateDutyPharmaciesInDb();
      revalidatePath("/");
      revalidatePath("/ecza");
      return NextResponse.json({ success: true, message: "Nöbetçi eczaneler güncellendi." });
    }

    // 2. Editör Panelinden Manuel Eczane Ekleme
    const session = await requireEditorialSession();
    if (!session) {
      return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
    }

    const body = (await req.json()) as {
      name?: string;
      address?: string;
      phone?: string;
      isDuty?: boolean;
      latitude?: number;
      longitude?: number;
    };

    const name = body.name?.trim();
    const address = body.address?.trim();
    const phone = body.phone?.trim();

    if (!name || !address || !phone) {
      return NextResponse.json({ error: "Eczane adı, adresi ve telefonu zorunludur." }, { status: 400 });
    }

    const isDuty = body.isDuty !== undefined ? Boolean(body.isDuty) : true;
    const latitude = typeof body.latitude === "number" ? body.latitude : 37.4185;
    const longitude = typeof body.longitude === "number" ? body.longitude : 41.362;

    if (prisma && hasDatabaseUrl) {
      const created = await prisma.pharmacy.create({
        data: {
          name,
          address,
          phone,
          latitude,
          longitude,
          isDuty,
          dutyDate: new Date(),
        },
      });
      revalidatePath("/");
      revalidatePath("/ecza");
      return NextResponse.json(created, { status: 201 });
    }

    if (isSupabaseAdminConfigured()) {
      const inserted = await supabaseMutate("pharmacies", "POST", {
        name,
        address,
        phone,
        latitude,
        longitude,
        is_duty: isDuty,
        duty_date: new Date().toISOString(),
      });
      revalidatePath("/");
      revalidatePath("/ecza");
      return NextResponse.json(inserted?.[0] || { name, address, phone, isDuty }, { status: 201 });
    }

    return NextResponse.json({ error: "Veritabanı yazma anahtarı tanımlı değil." }, { status: 503 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Eczane kaydedilemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await requireEditorialSession();
    if (!session) {
      return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
    }

    const body = (await req.json()) as { id?: string; isDuty?: boolean };
    if (!body.id || typeof body.isDuty !== "boolean") {
      return NextResponse.json({ error: "Geçersiz parametre." }, { status: 400 });
    }

    if (prisma && hasDatabaseUrl) {
      const updated = await prisma.pharmacy.update({
        where: { id: body.id },
        data: { isDuty: body.isDuty, dutyDate: new Date() },
      });
      revalidatePath("/");
      revalidatePath("/ecza");
      return NextResponse.json(updated);
    }

    if (isSupabaseAdminConfigured()) {
      await supabaseMutate(
        "pharmacies",
        "PATCH",
        { is_duty: body.isDuty, duty_date: new Date().toISOString() },
        `id=eq.${encodeURIComponent(body.id)}`
      );
      revalidatePath("/");
      revalidatePath("/ecza");
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Veritabanı yazma anahtarı tanımlı değil." }, { status: 503 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Nöbet durumu güncellenemedi.";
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
    if (!id) return NextResponse.json({ error: "Eczane kimliği (id) gerekli." }, { status: 400 });

    if (prisma && hasDatabaseUrl) {
      await prisma.pharmacy.delete({ where: { id } });
      revalidatePath("/");
      revalidatePath("/ecza");
      return NextResponse.json({ success: true });
    }

    if (isSupabaseAdminConfigured()) {
      await supabaseMutate("pharmacies", "DELETE", undefined, `id=eq.${encodeURIComponent(id)}`);
      revalidatePath("/");
      revalidatePath("/ecza");
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Veritabanı yazma anahtarı tanımlı değil." }, { status: 503 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Eczane silinemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
