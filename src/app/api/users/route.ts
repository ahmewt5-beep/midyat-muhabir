import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma, hasDatabaseUrl } from "@/lib/prisma";
import {
  supabaseSelect,
  supabaseMutate,
  isSupabaseAdminConfigured,
} from "@/lib/supabase-rest";
import { requireEditorialSession } from "@/lib/auth";
import { clampString, isValidEmail } from "@/lib/security";

const ALLOWED_ROLES = new Set(["ADMIN", "EDITOR", "COLUMNIST", "READER"]);

interface RawSupabaseUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  password_hash?: string;
  created_at: string;
}

export async function GET() {
  try {
    const session = await requireEditorialSession();
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Yalnızca Baş Yönetici erişebilir." }, { status: 403 });
    }

    if (prisma && hasDatabaseUrl) {
      const users = await prisma.user.findMany({
        select: { id: true, name: true, email: true, role: true, createdAt: true },
        orderBy: { createdAt: "asc" },
      });

      return NextResponse.json(
        users.map((u) => ({ ...u, createdAt: u.createdAt.toISOString() }))
      );
    }

    if (isSupabaseAdminConfigured()) {
      const rows = await supabaseSelect<RawSupabaseUserRow>(
        "users",
        "select=id,name,email,role,created_at&order=created_at.asc",
        { revalidate: 0, useServiceRole: true }
      );
      return NextResponse.json(
        (rows || []).map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          createdAt: u.created_at,
        }))
      );
    }

    return NextResponse.json([
      {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        role: session.user.role,
        createdAt: new Date().toISOString(),
      },
    ]);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Kullanıcılar alınamadı.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// Yeni editör/yazar/admin oluştur (Yalnızca ADMIN)
export async function POST(req: Request) {
  try {
    const session = await requireEditorialSession();
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Yalnızca Baş Yönetici hesap ekleyebilir." }, { status: 403 });
    }

    const body = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
      role?: string;
    };

    const name = clampString(body.name, 80);
    const email = clampString(body.email, 254).toLowerCase();
    const password = typeof body.password === "string" ? body.password : "";
    const role = body.role && ALLOWED_ROLES.has(body.role) ? body.role : "EDITOR";

    if (!name || !isValidEmail(email) || password.length < 8) {
      return NextResponse.json(
        { error: "Geçerli ad soyad, e-posta ve en az 8 karakterlik şifre zorunludur." },
        { status: 400 }
      );
    }

    const passwordHash = bcrypt.hashSync(password, 10);

    if (prisma && hasDatabaseUrl) {
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        return NextResponse.json({ error: "Bu e-posta ile kayıtlı hesap zaten var." }, { status: 409 });
      }

      const created = await prisma.user.create({
        data: { name, email, passwordHash, role },
        select: { id: true, name: true, email: true, role: true, createdAt: true },
      });

      return NextResponse.json(created, { status: 201 });
    }

    if (isSupabaseAdminConfigured()) {
      const existing = await supabaseSelect<{ id: string }>(
        "users",
        `select=id&email=eq.${encodeURIComponent(email)}&limit=1`,
        { revalidate: 0, useServiceRole: true }
      );
      if (existing && existing.length > 0) {
        return NextResponse.json({ error: "Bu e-posta ile kayıtlı hesap zaten var." }, { status: 409 });
      }

      const inserted = await supabaseMutate<RawSupabaseUserRow>("users", "POST", {
        name,
        email,
        password_hash: passwordHash,
        role,
      });
      const u = inserted?.[0];
      return NextResponse.json(
        {
          id: u?.id || `usr_${Date.now()}`,
          name,
          email,
          role,
          createdAt: u?.created_at || new Date().toISOString(),
        },
        { status: 201 }
      );
    }

    return NextResponse.json({ error: "Veritabanı yazma anahtarı tanımlı değil." }, { status: 503 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Hesap oluşturulamadı.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// Kendi şifresini değiştir (Giriş yapmış editör/admin)
export async function PATCH(req: Request) {
  try {
    const session = await requireEditorialSession();
    if (!session) return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });

    const body = (await req.json()) as { currentPassword?: string; newPassword?: string };
    const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";

    if (newPassword.length < 8 || newPassword.length > 128) {
      return NextResponse.json({ error: "Yeni şifre en az 8 karakter olmalıdır." }, { status: 400 });
    }

    const email = (session.user.email || "").toLowerCase();

    if (prisma && hasDatabaseUrl) {
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) return NextResponse.json({ error: "Kullanıcı bulunamadı." }, { status: 404 });

      const matches = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!matches) {
        return NextResponse.json({ error: "Mevcut şifreniz hatalı." }, { status: 400 });
      }

      await prisma.user.update({
        where: { id: user.id },
        data: { passwordHash: bcrypt.hashSync(newPassword, 10) },
      });

      return NextResponse.json({ success: true, message: "Şifreniz başarıyla güncellendi." });
    }

    if (isSupabaseAdminConfigured()) {
      const rows = await supabaseSelect<RawSupabaseUserRow>(
        "users",
        `select=id,password_hash&email=eq.${encodeURIComponent(email)}&limit=1`,
        { revalidate: 0, useServiceRole: true }
      );
      const user = rows?.[0];
      if (!user || !user.password_hash) {
        return NextResponse.json({ error: "Kullanıcı bulunamadı." }, { status: 404 });
      }

      const matches = await bcrypt.compare(currentPassword, user.password_hash);
      if (!matches) {
        return NextResponse.json({ error: "Mevcut şifreniz hatalı." }, { status: 400 });
      }

      await supabaseMutate(
        "users",
        "PATCH",
        { password_hash: bcrypt.hashSync(newPassword, 10), updated_at: new Date().toISOString() },
        `id=eq.${encodeURIComponent(user.id)}`
      );

      return NextResponse.json({ success: true, message: "Şifreniz başarıyla güncellendi." });
    }

    return NextResponse.json({ error: "Veritabanı yazma anahtarı tanımlı değil." }, { status: 503 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Şifre değiştirilemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await requireEditorialSession();
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Yalnızca Baş Yönetici hesap silebilir." }, { status: 403 });
    }

    const id = new URL(req.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Kullanıcı id gerekli." }, { status: 400 });
    if (id === session.user.id) {
      return NextResponse.json(
        { error: "Kendi aktif yönetici hesabınızı silemezsiniz." },
        { status: 400 }
      );
    }

    if (prisma && hasDatabaseUrl) {
      await prisma.user.delete({ where: { id } });
      return NextResponse.json({ success: true });
    }

    if (isSupabaseAdminConfigured()) {
      await supabaseMutate("users", "DELETE", undefined, `id=eq.${encodeURIComponent(id)}`);
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Veritabanı yazma anahtarı tanımlı değil." }, { status: 503 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Kullanıcı silinemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
