# 📰 GAZETE VE HABER PORTALI DÖNÜŞÜM PLANI (AGENT.MD)

Bu belge, projenin modern bir Türk haber portalına (Hürriyet, Mynet, Sözcü, Milliyet standardında) dönüştürülmesi için 10 uzman ajanın görev dağılımını, sorumluluklarını ve uygulama mimarisini tanımlar.

---

## 👥 Ajan Görev Dağılımı (10 Ajan)

### 🧹 Agent 1: E-Ticaret & Kurye Temizliği ve Veri Modeli Uyarlaması
- **Görev:** Eski e-ticaret, kurye, sepet, ödeme ve kargo kodlarını projeden tamamen ayıklamak.
- **Sorumluluklar:**
  - `src/store/cart-store.ts`, `src/hooks/use-cart.ts` ve ilgili bileşenleri kaldırmak.
  - `(shop)` rotalarını (`/go`, `/sepet`, `/takip`, `/urun`), `/courier`, `/business` sayfalarını ve API uçlarını temizlemek veya haber mimarisine uyarlamak.
  - `schema.prisma` ve `mock-data.ts` veri yapısını saf haber, köşe yazısı, galeri, video ve ajans kaynaklarına göre güncellemek.
  - Sıfır kırık import (clean build) sağlamak.

### 🎨 Agent 10: Gazete Tasarım Sistemi & Kurumsal Renk Paleti (Hürriyet / Mynet / Sözcü Ruhu)
- **Görev:** Türk basını haber sitesi kimliğini modern UI/UX ile harmanlamak.
- **Sorumluluklar:**
  - `src/app/globals.css` içinde modern basın renklerini tanımlamak: Bayrak/Gazete Kırmızısı (`#c8232c` / `#e11d48`), Manşet Laciverti (`#0a1633`), Füme (`#1e293b`), Sıcak Beyaz (`#ffffff`), Arka plan (`#f8fafc`).
  - Güçlü haber tipografisi, manşet rozetleri ("SON DAKİKA", "FLAŞ", "ÖZEL HABER"), yüksek kontrastlı kartlar.
  - Klasik gazete manşet hiyerarşisi (Göz yormayan, okuyucunun aradığını anında bulduğu düzen).

### 🏷️ Agent 8: Marka, Şehir & Dinamik Gazete Yapılandırması (`site-config.ts`)
- **Görev:** Gazetenin adı, logosu, şehri ve künyesini tek merkezden yönetilebilir hale getirmek.
- **Sorumluluklar:**
  - `src/lib/site-config.ts` oluşturmak (Gazete adı, slogan, şehir, logo, iletişim, sosyal medya, reklam tarifesi vb.).
  - Header, Footer, sayfa başlıkları ve SEO etiketlerinin bu konfigürasyondan beslenmesini sağlamak.
  - Türk Basın Kanunu standartlarına uygun resmi "Künye" (`/kunye`) sayfasını hazırlamak (İmtiyaz Sahibi, Genel Yayın Yönetmeni, Sorumlu Yazı İşleri Müdürü, Adres, Hukuk Müşaviri).

### 📊 Agent 7: Canlı Bilgi & Gösterge Bandı (Top Bar)
- **Görev:** Header üzerinde canlı finans, hava durumu ve tarih barı sunmak.
- **Sorumluluklar:**
  - Güncel Türkçe tarih & gün gösterimi.
  - Canlı Finans Göstergeleri: Dolar (USD/TRY), Euro (EUR/TRY), Gram Altın, BIST 100.
  - Şehir Hava Durumu (Sıcaklık ve ikon) ve Namaz Vakitleri / Günün Özeti göstergesi.

### 🗞️ Agent 2: Manşet & Sayfa Mimarisi (15'li Manşet, Sürmanşet, Flaş Bant)
- **Görev:** Ana sayfayı klasik ve modern bir gazete manşet hiyerarşisine kavuşturmak.
- **Sorumluluklar:**
  - **Son Dakika Kayan Yazı Bandı (Breaking News Ticker):** Kırmızı animasyonlu rozet ve akıcı son dakika başlıkları.
  - **Sürmanşet Bloğu:** Sayfanın en üstünde günün en önemli 3-4 haberinin görsel sürmanşet kutuları.
  - **15'li Numaralı Ana Manşet (Slider/Carousel):** Büyük manşet görseli, spot metin, 1-15 arası numaralandırılmış butonlar (hover ve click ile anında geçiş, otomatik oynatma).
  - **Yan Manşet (4'lü Sıcak Gelişmeler):** Ana manşetin yanında dikey/kutu formatında 3-4 kritik haber.

### ✍️ Agent 3: Köşe Yazarları & Yazarlar Köşesi
- **Görev:** Gazetenin fikir dünyasını ve köşe yazılarını vitrine çıkarmak.
- **Sorumluluklar:**
  - Ana sayfada öne çıkan köşe yazarları vitrini (Yazar profil fotosu, adı, köşe adı ve son yazı başlığı).
  - `/yazarlar` ana sayfası ve yazar profil detay / arşiv sayfası (`/yazarlar/[slug]`).
  - `/kose-yazilari/[slug]` zengin köşe yazısı okuma sayfası (Font büyütme/küçültme, yazar bio, yorumlar).

### 🗂️ Agent 4: Gazetecilik Kategori Mimarisi & Sayfaları
- **Görev:** Basın standartlarında kategori ağacı kurmak ve ana sayfada bloklar halinde sunmak.
- **Sorumluluklar:**
  - Kategoriler: Gündem, Siyaset, Asayiş, Ekonomi, Spor, Yerel Yönetim / Şehir, Kültür & Sanat, Eğitim, Dünya, Magazin.
  - `/kategori/[slug]` dinamik kategori sayfası (Manşet, ızgara haberler, en çok okunanlar, sayfalama).
  - Ana sayfada kategori bazlı vitrin blokları (Spor Bloğu, Ekonomi Bloğu, Asayiş & Gündem).

### 📸 Agent 5: Foto Galeri & Video Haber Merkezi
- **Görev:** Medya zengini içerikler için galeri ve video haber sistemini kurmak.
- **Sorumluluklar:**
  - `/galeri` ve `/galeri/[slug]` çoklu foto galeri izleyicisi (tam ekran, fotoğraf altı açıklamaları, sonraki/önceki fotoğraf).
  - `/video` ve `/video/[slug]` video haber oynatıcıları (YouTube, Twitter/X ve doğrudan video oynatma).
  - Ana sayfada kırmızı "VİDEO HABER" ve "FOTO GALERİ" vitrinleri.

### 📢 Agent 6: Reklam & Sponsorluk Yönetimi (Gelir Modeli)
- **Görev:** Haber sitelerinin ana gelir kaynağı olan reklam alanlarını standart ölçülerde yerleştirmek.
- **Sorumluluklar:**
  - Header Leaderboard (728x90) reklam alanı.
  - Manşet altı ve içerik arası (970x90 / 728x90) reklam bantları.
  - Haber içi (In-Article Responsive) sponsor alanları.
  - Sağ kenar çubuğu (Sidebar 300x250 ve 300x600 Sticky) reklam alanları.
  - "Reklam Verin / İletişim" yönlendirmeleri.

### ⚙️ Agent 9: Haber Odaklı Yönetim (Admin) Paneli
- **Görev:** Gazeteci ve editörlerin hızla haber ve köşe yazısı girebileceği pratik panel.
- **Sorumluluklar:**
  - E-ticaret sekmeleri tamamen kaldırılmış arayüz.
  - Haber giriş formu: Başlık, Spot (Özet), Zengin İçerik, Manşet Tipi (Ana Manşet, Sürmanşet, Flaş/Son Dakika, Normal), Ajans Kaynağı (AA, İHA, DHA, Özel Haber vb.), Muhabir/Yazar seçimi, Fotoğraf/Galeri yükleme.
  - Köşe yazısı giriş formu.
  - Foto galeri ve video haber ekleme aracı.
  - Yerel hizmetler yönetimi (Taziye ve Nöbetçi eczaneler).

---
*Bu mimari doğrultusunda tüm ajanların görevleri sırasıyla eksiksiz icra edilmektedir.*

