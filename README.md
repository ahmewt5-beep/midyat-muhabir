# Midyat Muhabir — Dijital Haber Portalı

Midyat, Mardin ve bölgeden güncel haberler, köşe yazıları, foto galeriler, video haberler, nöbetçi eczaneler ve taziye duyuruları için hazırlanmış siyah-beyaz kurumsal basın temalı Next.js 16 + Supabase haber portalı.

## Teknoloji Yığını
- **Framework:** Next.js 16 (App Router + Turbopack + `src/proxy.ts`)
- **Arayüz:** React 19 + Tailwind CSS v4 (Siyah-Beyaz Aydınlık / Karanlık Mod)
- **Veritabanı & Depolama:** Supabase PostgreSQL (RLS korumalı) + Prisma 7 + Supabase Storage (`news-media`)
- **Kimlik Doğrulama:** NextAuth.js (JWT + rol bazlı `ADMIN`/`EDITOR` yetkilendirmesi)

## Kurulum ve Çalıştırma

1. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```
2. `.env.example` dosyasını `.env.local` olarak kopyalayıp Supabase bilgilerinizi doldurun:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (Admin görsel yükleme & yazma işlemleri için)
   - `DATABASE_URL` (Supabase Transaction Pooler PostgreSQL URL)
   - `NEXTAUTH_URL` ve `NEXTAUTH_SECRET`
3. Prisma istemcisini üretin ve geliştirme sunucusunu başlatın:
   ```bash
   npx prisma generate
   npm run dev
   ```
4. Veritabanını örnek verilerle doldurmak için:
   ```bash
   npm run db:seed
   ```

## Canlı Yayın (Node.js / Sunucu + Supabase)
1. Projeyi GitHub deposuna gönderin ve sunucunuza çekin (`git clone`).
2. `.env.example` içindeki ortam değişkenlerini sunucuda tanımlayın (`NEXT_PUBLIC_SITE_URL` ve `NEXTAUTH_URL` canlı alan adınız olmalıdır).
3. Üretim derlemesini alıp başlatın:
   ```bash
   npm install
   npm run build
   npm run start
   ```
4. Supabase projesinde tüm tablolar, RLS politikaları ve `news-media` Storage kovası hazır haldedir.
