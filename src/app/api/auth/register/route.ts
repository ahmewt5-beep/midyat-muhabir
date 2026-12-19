import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma, hasDatabaseUrl } from "@/lib/prisma";
import {
  supabaseSelect,
  supabaseMutate,
  isSupabaseAdminConfigured,
} from "@/lib/supabase-rest";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { clampString, isValidEmail } from "@/lib/security";

interface RawSupabaseUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`register:${ip}`, 5, 30 * 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Çok fazla kayıt denemesi yapıldı. Lütfen daha sonra tekrar deneyin." },
        { status: 429 }
      );
    }

    const body = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
      website?: string; // Honeypot
    };

    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 });
    }

    const name = clampString(body.name, 80);
    const email = clampString(body.email, 254).toLowerCase();
    const password = typeof body.password === "string" ? body.password : "";

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Ad soyad, e-posta ve şifre zorunludur." },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json({ error: "Geçerli bir e-posta adresi giriniz." }, { status: 400 });
    }

    if (password.length < 8 || password.length > 128) {
      return NextResponse.json(
        { error: "Şifre 8 ile 128 karakter arasında olmalıdır." },
        { status: 400 }
      );
    }

    const passwordHash = bcrypt.hashSync(password, 10);

    if (prisma && hasDatabaseUrl) {
      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) {
        return NextResponse.json(
          { error: "Bu e-posta adresiyle kayıtlı bir hesap zaten mevcut." },
          { status: 409 }
        );
      }

      const newUser = await prisma.user.create({
        data: { email, name, passwordHash, role: "READER" },
        select: { id: true, email: true, name: true, role: true },
      });

      return NextResponse.json(newUser, { status: 201 });
    }

    if (isSupabaseAdminConfigured()) {
      const existing = await supabaseSelect<{ id: string }>(
        "users",
        `select=id&email=eq.${encodeURIComponent(email)}&limit=1`,
        { revalidate: 0, useServiceRole: true }
      );
      if (existing && existing.length > 0) {
        return NextResponse.json(
          { error: "Bu e-posta adresiyle kayıtlı bir hesap zaten mevcut." },
          { status: 409 }
        );
      }

      const inserted = await supabaseMutate<RawSupabaseUser>("users", "POST", {
        email,
        name,
        password_hash: passwordHash,
        role: "READER",
      });
      const created = inserted?.[0];
      return NextResponse.json(
        {
          id: created?.id || `usr_${Date.now()}`,
          email,
          name,
          role: "READER",
        },
        { status: 201 }
      );
    }

    return NextResponse.json(
      { error: "Üyelik kaydı için sunucu veritabanı anahtarı yapılandırılmalıdır." },
      { status: 503 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Kayıt işlemi başarısız.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
