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

## Ücretsiz Canlı Yayın (Cloudflare Workers + Supabase)
1. Cloudflare Dashboard → **Workers & Pages → Create → Workers → Connect to Git** bölümünden GitHub deposunu seçin.
2. **Build command:** `npm run cf:build` | **Deploy command:** `npx opennextjs-cloudflare deploy`
3. Cloudflare Worker **Settings → Variables and Secrets** altına şu değişkenleri ekleyin:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` *(Secret)*
   - `NEXTAUTH_SECRET` *(Secret — en az 32 karakter rastgele)*
   - `NEXTAUTH_URL` ve `NEXT_PUBLIC_SITE_URL` *(canlı alan adınız / `.workers.dev` adresiniz)*
4. Supabase projesinde tüm tablolar, RLS politikaları ve `news-media` Storage kovası hazır haldedir.
