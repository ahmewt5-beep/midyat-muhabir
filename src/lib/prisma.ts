// Cloudflare Workers & Edge-uyumlu veri katmanı:
// Tüm canlı okuma, yazma, kimlik doğrulama ve Storage işlemleri `src/lib/supabase-rest.ts`
// üzerinden doğrudan HTTPS Supabase PostgREST API ile çalışır (sıfır native Rust/TCP bağımlılığı).
// Yerel Prisma şema & seed araçları (`prisma/schema.prisma`, `prisma/seed.ts`) korunur.

import type { PrismaClient } from "@prisma/client";

export const hasDatabaseUrl = false;
export const prisma: PrismaClient | null = null;
