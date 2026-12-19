import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { requireEditorialSession } from "@/lib/auth";
import { uploadToSupabaseStorage, isSupabaseAdminConfigured } from "@/lib/supabase-rest";
import { slugifyTr } from "@/lib/slugify";
import { verifyImageMagicBytes } from "@/lib/security";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`upload:${ip}`, 30, 10 * 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Çok sık görsel yükleme isteği gönderildi. Lütfen biraz bekleyin." },
        { status: 429 }
      );
    }

    const session = await requireEditorialSession();
    if (!session) {
      return NextResponse.json(
        { error: "Görsel yüklemek için editör yetkisi gereklidir." },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Lütfen geçerli bir görsel dosyası seçin." }, { status: 400 });
    }

    if (file.size === 0 || file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Görsel boyutu 0 byte'tan büyük ve en fazla 5 MB olabilir." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Gerçek dosya imzası (Magic-Byte) doğrulaması — sahte MIME koruması
    const magic = verifyImageMagicBytes(buffer, file.type);
    if (!magic.valid || !magic.ext) {
      return NextResponse.json(
        { error: "Geçersiz veya bozuk görsel dosyası. Yalnızca gerçek JPG, PNG, WEBP veya AVIF kabul edilir." },
        { status: 400 }
      );
    }

    const baseName = slugifyTr(file.name.replace(/\.[^.]+$/, "")).slice(0, 48);
    const fileName = `${Date.now()}-${baseName}.${magic.ext}`;
    const folder = new Date().toISOString().slice(0, 7);
    const storagePath = `${folder}/${fileName}`;

    if (isSupabaseAdminConfigured()) {
      const publicUrl = await uploadToSupabaseStorage("news-media", storagePath, buffer, file.type);
      if (publicUrl) {
        return NextResponse.json({ url: publicUrl, storage: "supabase" }, { status: 201 });
      }
    }

    if (process.env.NODE_ENV !== "production") {
      const uploadDir = path.join(process.cwd(), "public", "uploads", folder);
      await mkdir(uploadDir, { recursive: true });
      await writeFile(path.join(uploadDir, fileName), buffer);
      return NextResponse.json(
        { url: `/uploads/${folder}/${fileName}`, storage: "local" },
        { status: 201 }
      );
    }

    return NextResponse.json(
      { error: "Canlı ortamda görsel yüklemek için SUPABASE_SERVICE_ROLE_KEY tanımlanmalıdır." },
      { status: 503 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Görsel yüklenemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
