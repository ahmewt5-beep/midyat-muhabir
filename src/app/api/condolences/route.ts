import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma, hasDatabaseUrl } from "@/lib/prisma";
import { getCondolences } from "@/lib/data";
import { requireEditorialSession } from "@/lib/auth";
import { supabaseMutate, isSupabaseAdminConfigured } from "@/lib/supabase-rest";

export async function GET() {
  try {
    const condolences = await getCondolences(50);
    return NextResponse.json(condolences);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Taziye ilanları alınamadı.";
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
      deceasedName?: string;
      dateOfDeath?: string;
      funeralTime?: string;
      funeralAddress?: string;
      condolenceAddress?: string;
      contactName?: string;
      contactPhone?: string;
      notes?: string;
    };

    const deceasedName = body.deceasedName?.trim();
    const funeralAddress = body.funeralAddress?.trim();
    const condolenceAddress = body.condolenceAddress?.trim();
    const contactName = body.contactName?.trim();
    const contactPhone = body.contactPhone?.trim();

    if (!deceasedName || !funeralAddress || !condolenceAddress || !contactName || !contactPhone) {
      return NextResponse.json(
        { error: "Merhum adı, defin yeri, taziye evi ve iletişim bilgileri zorunludur." },
        { status: 400 }
      );
    }

    const parsedDate = body.dateOfDeath ? new Date(body.dateOfDeath) : new Date();
    const validDate = Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;

    if (prisma && hasDatabaseUrl) {
      const created = await prisma.condolence.create({
        data: {
          deceasedName,
          dateOfDeath: validDate,
          funeralTime: body.funeralTime?.trim() || null,
          funeralAddress,
          condolenceAddress,
          contactName,
          contactPhone,
          notes: body.notes?.trim() || null,
        },
      });

      revalidatePath("/");
      revalidatePath("/taziyeler");
      return NextResponse.json(created, { status: 201 });
    }

    if (isSupabaseAdminConfigured()) {
      const inserted = await supabaseMutate("condolences", "POST", {
        deceased_name: deceasedName,
        date_of_death: validDate.toISOString(),
        funeral_time: body.funeralTime?.trim() || null,
        funeral_address: funeralAddress,
        condolence_address: condolenceAddress,
        contact_name: contactName,
        contact_phone: contactPhone,
        notes: body.notes?.trim() || null,
      });

      revalidatePath("/");
      revalidatePath("/taziyeler");
      return NextResponse.json(inserted?.[0] || { deceasedName }, { status: 201 });
    }

    return NextResponse.json({ error: "Veritabanı yazma anahtarı tanımlı değil." }, { status: 503 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Taziye ilanı kaydedilemedi.";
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
    if (!id) return NextResponse.json({ error: "İlan kimliği (id) gerekli." }, { status: 400 });

    if (prisma && hasDatabaseUrl) {
      await prisma.condolence.delete({ where: { id } });
      revalidatePath("/");
      revalidatePath("/taziyeler");
      return NextResponse.json({ success: true });
    }

    if (isSupabaseAdminConfigured()) {
      await supabaseMutate("condolences", "DELETE", undefined, `id=eq.${encodeURIComponent(id)}`);
      revalidatePath("/");
      revalidatePath("/taziyeler");
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Veritabanı yazma anahtarı tanımlı değil." }, { status: 503 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Taziye ilanı silinemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
