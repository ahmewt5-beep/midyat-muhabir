import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma, hasDatabaseUrl } from "@/lib/prisma";
import { requireEditorialSession } from "@/lib/auth";
import { clampString, isValidEmail } from "@/lib/security";

const ALLOWED_ROLES = new Set(["ADMIN", "EDITOR", "COLUMNIST", "READER"]);

export async function GET() {
  try {
    const session = await requireEditorialSession();
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Yalnızca Baş Yönetici erişebilir." }, { status: 403 });
    }

    if (!prisma || !hasDatabaseUrl) {
      return NextResponse.json([
        {
          id: session.user.id,
          name: session.user.name,
          email: session.user.email,
          role: session.user.role,
          createdAt: new Date().toISOString(),
        },
      ]);
    }

    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, createdAt: true },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json(
      users.map((u) => ({ ...u, createdAt: u.createdAt.toISOString() }))
    );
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

    if (!prisma || !hasDatabaseUrl) {
      return NextResponse.json({ error: "DATABASE_URL tanımlı değil." }, { status: 503 });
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

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Bu e-posta ile kayıtlı hesap zaten var." }, { status: 409 });
    }

    const created = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: bcrypt.hashSync(password, 10),
        role,
      },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });

    return NextResponse.json(created, { status: 201 });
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

    if (!prisma || !hasDatabaseUrl) {
      return NextResponse.json({ error: "Şifre değişimi için DATABASE_URL gereklidir." }, { status: 503 });
    }

    const body = (await req.json()) as { currentPassword?: string; newPassword?: string };
    const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";

    if (newPassword.length < 8 || newPassword.length > 128) {
      return NextResponse.json({ error: "Yeni şifre en az 8 karakter olmalıdır." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email: session.user.email || "" } });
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

    if (!prisma || !hasDatabaseUrl) {
      return NextResponse.json({ error: "DATABASE_URL tanımlı değil." }, { status: 503 });
    }

    const id = new URL(req.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Kullanıcı id gerekli." }, { status: 400 });
    if (id === session.user.id) {
      return NextResponse.json({ error: "Kendi aktif yönetici hesabınızı silemezsiniz." }, { status: 400 });
    }

    await prisma.user.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Kullanıcı silinemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
