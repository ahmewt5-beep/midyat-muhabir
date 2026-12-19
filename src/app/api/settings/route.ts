import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma, hasDatabaseUrl } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/data";
import { requireEditorialSession } from "@/lib/auth";
import { clampString, isValidEmail } from "@/lib/security";
import { supabaseMutate, isSupabaseAdminConfigured } from "@/lib/supabase-rest";

export async function GET() {
  try {
    const settings = await getSiteSettings();
    return NextResponse.json(settings);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Ayarlar alınamadı.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await requireEditorialSession();
    if (!session) return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });

    const body = (await req.json()) as Partial<{
      siteName: string;
      slogan: string;
      phone: string;
      whatsapp: string;
      email: string;
      address: string;
      imtiyazSahibi: string;
      genelYayinYonetmeni: string;
      yaziIsleriMuduru: string;
      haberMuduru: string;
      hukukDanismani: string;
    }>;

    const current = await getSiteSettings();
    const next = {
      siteName: clampString(body.siteName, 80) || current.siteName,
      slogan: clampString(body.slogan, 140) || current.slogan,
      phone: clampString(body.phone, 40) || current.phone,
      whatsapp: clampString(body.whatsapp, 20).replace(/[^0-9]/g, "") || current.whatsapp,
      email: clampString(body.email, 254).toLowerCase() || current.email,
      address: clampString(body.address, 250) || current.address,
      imtiyazSahibi: clampString(body.imtiyazSahibi, 140) || current.imtiyazSahibi,
      genelYayinYonetmeni: clampString(body.genelYayinYonetmeni, 100) || current.genelYayinYonetmeni,
      yaziIsleriMuduru: clampString(body.yaziIsleriMuduru, 100) || current.yaziIsleriMuduru,
      haberMuduru: clampString(body.haberMuduru, 100) || current.haberMuduru,
      hukukDanismani: clampString(body.hukukDanismani, 100) || current.hukukDanismani,
    };

    if (!isValidEmail(next.email)) {
      return NextResponse.json({ error: "Geçersiz kurumsal e-posta adresi." }, { status: 400 });
    }

    if (prisma && hasDatabaseUrl) {
      await prisma.siteSetting.upsert({
        where: { key: "default" },
        update: next,
        create: { key: "default", ...next },
      });
      revalidatePath("/");
      revalidatePath("/kunye");
      return NextResponse.json(next);
    }

    if (isSupabaseAdminConfigured()) {
      await supabaseMutate(
        "site_settings",
        "PATCH",
        {
          site_name: next.siteName,
          slogan: next.slogan,
          phone: next.phone,
          whatsapp: next.whatsapp,
          email: next.email,
          address: next.address,
          imtiyaz_sahibi: next.imtiyazSahibi,
          genel_yayin_yonetmeni: next.genelYayinYonetmeni,
          yazi_isleri_muduru: next.yaziIsleriMuduru,
          haber_muduru: next.haberMuduru,
          hukuk_danismani: next.hukukDanismani,
          updated_at: new Date().toISOString(),
        },
        "key=eq.default"
      );
      revalidatePath("/");
      revalidatePath("/kunye");
      return NextResponse.json(next);
    }

    return NextResponse.json({ error: "Veritabanı yazma anahtarı tanımlı değil." }, { status: 503 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Site ayarları güncellenemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
