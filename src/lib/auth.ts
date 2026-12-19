import { NextAuthOptions, getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma, hasDatabaseUrl } from "@/lib/prisma";
import { supabaseSelect, isSupabaseAdminConfigured } from "@/lib/supabase-rest";
import { checkRateLimit } from "@/lib/rate-limit";

const EDITORIAL_ROLES = new Set(["ADMIN", "EDITOR"]);

interface SupabaseUserRow {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  role: string;
}

export function isEditorialRole(role?: string | null): boolean {
  return Boolean(role && EDITORIAL_ROLES.has(role));
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "E-Posta", type: "email", placeholder: "admin@midyatmuhabir.com" },
        password: { label: "Şifre", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email?.trim().toLowerCase();
        const password = credentials?.password;

        if (!email || !password) {
          throw new Error("Lütfen e-posta ve şifrenizi girin.");
        }

        // Brute-force koruması: 15 dakikada en fazla 10 giriş denemesi
        const rl = checkRateLimit(`login:${email}`, 10, 15 * 60_000);
        if (!rl.allowed) {
          throw new Error(
            `Çok fazla başarısız giriş denemesi. Lütfen ${Math.ceil(rl.retryAfterSec / 60)} dakika sonra tekrar deneyin.`
          );
        }

        // 1. Doğrudan PostgreSQL / Prisma bağlantısı varsa
        if (prisma && hasDatabaseUrl) {
          const user = await prisma.user.findUnique({
            where: { email },
          });

          if (!user) {
            throw new Error("E-posta veya şifre hatalı.");
          }

          const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
          if (!isPasswordValid) {
            throw new Error("E-posta veya şifre hatalı.");
          }

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          };
        }

        // 2. Cloudflare Workers uyumlu HTTPS Supabase REST doğrulaması (SUPABASE_SERVICE_ROLE_KEY)
        if (isSupabaseAdminConfigured()) {
          const rows = await supabaseSelect<SupabaseUserRow>(
            "users",
            `select=id,email,name,password_hash,role&email=eq.${encodeURIComponent(email)}&limit=1`,
            { revalidate: 0, useServiceRole: true }
          );

          const user = rows?.[0];
          if (!user) {
            throw new Error("E-posta veya şifre hatalı.");
          }

          const isPasswordValid = await bcrypt.compare(password, user.password_hash);
          if (!isPasswordValid) {
            throw new Error("E-posta veya şifre hatalı.");
          }

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          };
        }

        // 3. YALNIZCA geliştirme ortamında ve hiçbir sunucu anahtarı bağlı değilken yerel önizleme girişi
        if (process.env.NODE_ENV !== "production") {
          const devPassword = process.env.DEV_ADMIN_PASSWORD || "MidyatMuhabir2026!";
          if (email === "admin@midyatmuhabir.com" && password === devPassword) {
            return {
              id: "usr_admin_01",
              email: "admin@midyatmuhabir.com",
              name: "Midyat Muhabir Yazı İşleri",
              role: "ADMIN",
            };
          }
          if (email === "editor@midyatmuhabir.com" && password === devPassword) {
            return {
              id: "usr_editor_01",
              email: "editor@midyatmuhabir.com",
              name: "Haber Masası Editörü",
              role: "EDITOR",
            };
          }
        }

        throw new Error("E-posta veya şifre hatalı.");
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
      }
      return session;
    },
  },
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 7, // 7 gün
  },
  pages: {
    signIn: "/login",
  },
  get secret() {
    return process.env.NEXTAUTH_SECRET;
  },
};

export async function requireEditorialSession() {
  const session = await getServerSession(authOptions);
  if (!session?.user || !isEditorialRole(session.user.role)) {
    return null;
  }
  return session;
}
