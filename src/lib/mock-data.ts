// src/lib/mock-data.ts
// Midyat Muhabir — Çevrimdışı / Yedek Veri Havuzu (Sıfır 'any', sıfır kırık görsel/video)

export type HeadlineType = "MAIN" | "SURMANSET" | "FLASH" | "NORMAL";

export interface NewsItem {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  imageUrl: string;
  category: string;
  categorySlug: string;
  tags: string[];
  headlineType: HeadlineType;
  order: number;
  agency: string;
  author: {
    name: string;
  };
  views: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface ColumnArticleItem {
  id: string;
  columnistId: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  createdAt: string;
  views: number;
}

export interface Columnist {
  id: string;
  name: string;
  slug: string;
  title: string; // Köşe Adı
  avatarUrl: string;
  bio: string;
  newspaperRole: string;
  email?: string;
  latestColumn: ColumnArticleItem;
  columns: ColumnArticleItem[];
}

export interface PhotoGalleryItem {
  id: string;
  title: string;
  slug: string;
  description?: string;
  coverImage: string;
  category: string;
  itemCount: number;
  views: number;
  createdAt: string;
  photos: {
    id?: string;
    url: string;
    caption: string;
  }[];
}

export interface VideoNewsItem {
  id: string;
  title: string;
  slug: string;
  summary?: string;
  thumbnailUrl: string;
  videoUrl: string;
  duration: string;
  category: string;
  views: number;
  createdAt: string;
}

export type AdPlacement =
  | "HEADER_LEADERBOARD"
  | "MANSET_ALTI"
  | "IN_ARTICLE"
  | "SIDEBAR_TOP"
  | "SIDEBAR_STICKY";

export interface AdBannerItem {
  id: string;
  title: string;
  placement: AdPlacement;
  imageUrl: string;
  targetUrl: string;
  altText: string;
  dimensions: string;
  isActive: boolean;
}

export interface CondolenceItem {
  id: string;
  deceasedName: string;
  dateOfDeath: string;
  funeralTime: string | null;
  funeralAddress: string;
  condolenceAddress: string;
  contactName: string;
  contactPhone: string;
  notes: string | null;
}

export interface PharmacyItem {
  id: string;
  name: string;
  address: string;
  phone: string;
  latitude: number | null;
  longitude: number | null;
  isDuty: boolean;
  dutyDate: string;
}

export interface TouristPlaceItem {
  id: string;
  name: string;
  slug: string;
  history: string;
  description: string;
  openingHours: string | null;
  admissionFee: string | null;
  address: string;
  latitude: number;
  longitude: number;
  images: string[];
  category: string;
}

export interface FinancialIndicator {
  name: string;
  code: string;
  value: string;
  change: string;
  isUp: boolean;
}

export interface WeatherInfo {
  city: string;
  degree: number;
  condition: string;
  high: number;
  low: number;
}

export interface CommentItem {
  id: string;
  newsId?: string | null;
  columnId?: string | null;
  authorName: string;
  content: string;
  createdAt: string;
}

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();
const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();
const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();

export const mockFinancialIndicators: FinancialIndicator[] = [
  { name: "DOLAR", code: "USD/TRY", value: "38.42", change: "+0.18%", isUp: true },
  { name: "EURO", code: "EUR/TRY", value: "41.65", change: "+0.24%", isUp: true },
  { name: "GRAM ALTIN", code: "GLD", value: "3.185 ₺", change: "+0.62%", isUp: true },
  { name: "BIST 100", code: "XU100", value: "9.940", change: "-0.32%", isUp: false },
];

export const mockWeather: WeatherInfo = {
  city: "Midyat",
  degree: 21,
  condition: "Açık",
  high: 24,
  low: 12,
};

export const mockMainHeadlines: NewsItem[] = [
  {
    id: "news_m_01",
    title: "Matiate Yeraltı Şehrinde 1800 Yıllık Yeni Galeriler Gün Yüzüne Çıkarıldı",
    slug: "matiate-yeralti-sehrinde-yeni-galeriler-gun-yuzune-cikarildi",
    summary:
      "Midyat'ta sürdürülen arkeolojik kazılarda Roma ve erken Hristiyanlık dönemlerine ait yeni ibadet salonları, su sarnıçları ve mozaik zeminler ortaya çıkarıldı.",
    content:
      "Midyat ilçesinde Kültür ve Turizm Bakanlığı koordinasyonunda sürdürülen Matiate Yeraltı Şehri kazı çalışmalarında tarihi bir aşamaya daha ulaşıldı.\n\nKazı heyetinden yapılan açıklamada, kireçtaşı ana kayaya oyulmuş birbirine bağlı 49 yeni mekanın temizlendiği ve 2. yüzyıla tarihlenen kabartmaların belgelendiği bildirildi.\n\nUzmanlar, Matiate'nin tamamı açıldığında dünyanın kesintisiz en büyük yeraltı yerleşimlerinden biri olarak UNESCO sürecine doğrudan güç katacağını vurguluyor.",
    imageUrl: "https://images.unsplash.com/photo-1548625361-155de6c7f54d?w=1200&auto=format&fit=crop&q=80",
    category: "Midyat & Yerel",
    categorySlug: "yerel",
    tags: ["Midyat", "Matiate", "Arkeoloji", "UNESCO"],
    headlineType: "MAIN",
    order: 1,
    agency: "Özel Haber",
    author: { name: "Midyat Muhabir Masası" },
    views: 61520,
    isPublished: true,
    createdAt: minutesAgo(25),
  },
  {
    id: "news_m_02",
    title: "Cumhurbaşkanlığı Kabinesi Toplandı: Bölgesel Kalkınma ve İstihdam Paketi Masada",
    slug: "kabine-toplandi-bolgesel-kalkinma-ve-istihdam-paketi",
    summary:
      "Kabine toplantısı sonrası yapılan açıklamada enflasyonla mücadele, yerel esnafa finansman desteği ve yeni istihdam teşvikleri öne çıktı.",
    content:
      "Ankara'da yaklaşık 4 saat süren kritik kabine toplantısında ekonomideki son veriler, dezenflasyon süreci ve Doğu-Güneydoğu illerine yönelik yeni yatırım teşvikleri ele alındı.\n\nToplantı ardından yapılan değerlendirmede, küçük esnaf ve genç girişimciler için yeni kredi kolaylıklarının önümüzdeki haftalarda devreye alınacağı kaydedildi.",
    imageUrl: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=1200&auto=format&fit=crop&q=80",
    category: "Gündem",
    categorySlug: "gundem",
    tags: ["Kabine", "Ekonomi", "Gündem"],
    headlineType: "MAIN",
    order: 2,
    agency: "AA",
    author: { name: "Ankara Bürosu" },
    views: 45210,
    isPublished: true,
    createdAt: hoursAgo(1),
  },
  {
    id: "news_m_03",
    title: "Tarihi İpek Yolu Koridorunda Yeni Lojistik ve Ulaşım Yatırımları Başladı",
    slug: "tarihi-ipek-yolu-koridorunda-yeni-lojistik-yatirimlari",
    summary:
      "Güneydoğu'nun ticaret hacmini artıracak karayolu ve lojistik merkez projelerinin ilk etabında çalışmalar hız kazandı.",
    content:
      "Ulaştırma ve Altyapı Bakanlığı tarafından planlanan bölünmüş yol ve lojistik aktarma merkezlerinin ilk etabı Mardin-Midyat hattında hız kazandı.\n\nProje tamamlandığında bölge ürünlerinin ulusal ve uluslararası pazarlara erişim süresinin yüzde 35 kısalması bekleniyor.",
    imageUrl: "https://images.unsplash.com/photo-1578575437130-527eed3abbec?w=1200&auto=format&fit=crop&q=80",
    category: "Ekonomi",
    categorySlug: "ekonomi",
    tags: ["İpek Yolu", "Ulaşım", "Ekonomi", "Mardin"],
    headlineType: "MAIN",
    order: 3,
    agency: "İHA",
    author: { name: "Ekonomi Masası" },
    views: 32140,
    isPublished: true,
    createdAt: hoursAgo(2),
  },
  {
    id: "news_m_04",
    title: "Merkez Bankası Faiz Kararını Açıkladı: Piyasalarda İlk Tepki Ne Oldu?",
    slug: "merkez-bankasi-faiz-kararini-acikladi-piyasa-tepkisi",
    summary:
      "Para Politikası Kurulu toplantısı tamamlandı. Karar metninde fiyat istikrarı ve sıkı para politikası vurgusu öne çıktı.",
    content:
      "Türkiye Cumhuriyet Merkez Bankası Para Politikası Kurulu aylık değerlendirme toplantısını tamamladı.\n\nKarar metninde enflasyon beklentilerindeki iyileşme yakından izlenirken, kur ve borsa tarafında kararın ardından dengeli bir seyir hakim oldu.",
    imageUrl: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200&auto=format&fit=crop&q=80",
    category: "Ekonomi",
    categorySlug: "ekonomi",
    tags: ["TCMB", "Faiz", "Piyasalar"],
    headlineType: "MAIN",
    order: 4,
    agency: "AA",
    author: { name: "Ekonomi Masası" },
    views: 28430,
    isPublished: true,
    createdAt: hoursAgo(3),
  },
  {
    id: "news_m_05",
    title: "Midyat Belediyespor Ligde Kritik Virajda: Taraftara Tribün Çağrısı",
    slug: "midyat-belediyespor-ligde-kritik-virajda-taraftara-cagri",
    summary:
      "Hafta sonu oynanacak zorlu karşılaşma öncesi hazırlıklarını tamamlayan ekip taraftarının desteğini bekliyor.",
    content:
      "Bölgesel ligde üst sıralar için mücadele eden Midyat Belediyespor, hafta sonu sahasında oynayacağı kritik maçın taktik idmanını tamamladı.\n\nTeknik heyet tüm Midyatlı sporseverleri ilçe stadına davet etti.",
    imageUrl: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=1200&auto=format&fit=crop&q=80",
    category: "Spor",
    categorySlug: "spor",
    tags: ["Midyat", "Futbol", "Spor"],
    headlineType: "MAIN",
    order: 5,
    agency: "Özel Haber",
    author: { name: "Spor Servisi" },
    views: 52910,
    isPublished: true,
    createdAt: hoursAgo(4),
  },
  {
    id: "news_m_06",
    title: "Mardin ve Midyat Genelinde Eş Zamanlı Huzur ve Trafik Uygulaması",
    slug: "mardin-ve-midyat-genelinde-huzur-ve-trafik-uygulamasi",
    summary:
      "İlçe Emniyet Müdürlüğü ve Jandarma ekiplerinin ortak denetimlerinde ana arterlerde kapsamlı güvenlik kontrolü gerçekleştirildi.",
    content:
      "Vatandaşların huzur ve güvenliğini sağlamak amacıyla Midyat ilçe merkezi, Estel ve çevre bağlantı yollarında geniş çaplı asayiş ve trafik denetimi yapıldı.",
    imageUrl: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=1200&auto=format&fit=crop&q=80",
    category: "Asayiş",
    categorySlug: "asayis",
    tags: ["Asayiş", "Midyat", "Emniyet"],
    headlineType: "MAIN",
    order: 6,
    agency: "DHA",
    author: { name: "Asayiş Masası" },
    views: 39150,
    isPublished: true,
    createdAt: hoursAgo(5),
  },
  {
    id: "news_m_07",
    title: "Milli Eğitim Bakanlığından Yeni Dönem Müfredat ve Sınav Takvimi Açıklaması",
    slug: "meb-yeni-donem-mufredat-ve-sinav-takvimi",
    summary:
      "Bakanlık merkezi sınav tarihlerini ve beceri temelli yeni ders uygulamalarına ilişkin kılavuzu yayımladı.",
    content:
      "Milli Eğitim Bakanlığı, LGS ve YKS hazırlık sürecindeki öğrenciler için yeni çalışma takvimini ve örnek soru kitapçıklarını erişime açtı.",
    imageUrl: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1200&auto=format&fit=crop&q=80",
    category: "Eğitim",
    categorySlug: "egitim",
    tags: ["MEB", "Eğitim", "Sınav"],
    headlineType: "MAIN",
    order: 7,
    agency: "AA",
    author: { name: "Eğitim Servisi" },
    views: 34520,
    isPublished: true,
    createdAt: hoursAgo(6),
  },
  {
    id: "news_m_08",
    title: "Bölge Çiftçisine Mazot, Gübre ve Sulama Desteği Hesaplara Yatırılıyor",
    slug: "bolge-ciftcisine-mazot-gubre-ve-sulama-destegi",
    summary:
      "Tarım ve Orman Bakanlığı, Mezopotamya havzasındaki buğday, mercimek ve zeytin üreticilerine yönelik destek ödemelerini başlattı.",
    content:
      "Tarımsal üretimi güçlendirmek amacıyla hazırlanan mazot, gübre ve basınçlı sulama destek ödemeleri çiftçilerin hesaplarına aktarılıyor.",
    imageUrl: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=1200&auto=format&fit=crop&q=80",
    category: "Midyat & Yerel",
    categorySlug: "yerel",
    tags: ["Tarım", "Çiftçi", "Midyat", "Destek"],
    headlineType: "MAIN",
    order: 8,
    agency: "İHA",
    author: { name: "Yerel Masası" },
    views: 22190,
    isPublished: true,
    createdAt: hoursAgo(7),
  },
  {
    id: "news_m_09",
    title: "Ankara'da Yoğun Diplomasi Trafiği: Bölgesel İş Birliği Zirvesi Başlıyor",
    slug: "ankarada-yogun-diplomasi-trafigi-is-birligi-zirvesi",
    summary:
      "Türkiye'nin ev sahipliğinde gerçekleştirilecek zirvede ticaret, enerji ve bölgesel istikrar başlıkları ele alınacak.",
    content:
      "Dışişleri Bakanlığı koordinasyonunda düzenlenen zirve için çok sayıda ülkenin dışişleri bakanı ve heyet başkanı Ankara'da bir araya geliyor.",
    imageUrl: "https://images.unsplash.com/photo-1526470608268-f674ce90ebd4?w=1200&auto=format&fit=crop&q=80",
    category: "Siyaset",
    categorySlug: "siyaset",
    tags: ["Diplomasi", "Siyaset", "Ankara"],
    headlineType: "MAIN",
    order: 9,
    agency: "AA",
    author: { name: "Siyaset Masası" },
    views: 41200,
    isPublished: true,
    createdAt: hoursAgo(8),
  },
  {
    id: "news_m_10",
    title: "Midyat Telkari Ustalarının Eserleri Uluslararası Tasarım Fuarında Sergileniyor",
    slug: "midyat-telkari-ustalarinin-eserleri-uluslararasi-fuarda",
    summary:
      "Asırlık 925 ayar gümüş telkari geleneğini modern çizgilerle buluşturan genç ustalar Avrupa'da yoğun ilgi gördü.",
    content:
      "Midyat'ın tescilli el sanatı telkari, genç ustaların hazırladığı özel koleksiyonla uluslararası tasarım sahnesine taşındı.",
    imageUrl: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=1200&auto=format&fit=crop&q=80",
    category: "Kültür & Sanat",
    categorySlug: "kultur-sanat",
    tags: ["Telkari", "Midyat", "Kültür", "Sanat"],
    headlineType: "MAIN",
    order: 10,
    agency: "Özel Haber",
    author: { name: "Kültür Masası" },
    views: 18940,
    isPublished: true,
    createdAt: hoursAgo(9),
  },
  {
    id: "news_m_11",
    title: "Sağlık Bakanlığından Aile Hekimliği ve Hastane Randevu Sisteminde Yeni Dönem",
    slug: "aile-hekimligi-ve-randevu-sisteminde-yeni-donem",
    summary:
      "Birinci basamak sağlık hizmetlerinde tetkik ve kronik hasta takibi kolaylaşırken hastane yoğunluğunun azaltılması hedefleniyor.",
    content:
      "Sağlık Bakanlığı tarafından yürürlüğe alınan yeni düzenleme ile vatandaşlar pek çok rutin tahlili mahallelerindeki aile sağlığı merkezlerinden hızlıca tamamlayabilecek.",
    imageUrl: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=1200&auto=format&fit=crop&q=80",
    category: "Gündem",
    categorySlug: "gundem",
    tags: ["Sağlık", "MHRS", "Gündem"],
    headlineType: "MAIN",
    order: 11,
    agency: "AA",
    author: { name: "Sağlık Servisi" },
    views: 29800,
    isPublished: true,
    createdAt: hoursAgo(10),
  },
  {
    id: "news_m_12",
    title: "Meteoroloji'den Güneydoğu İçin Sağanak ve Rüzgar Uyarısı",
    slug: "meteorolojiden-guneydogu-icin-saganak-ve-ruzgar-uyarisi",
    summary:
      "MGM verilerine göre hafta sonu bölgede yer yer kuvvetli yağış ve sıcaklık düşüşü bekleniyor.",
    content:
      "Meteoroloji Genel Müdürlüğü 15. Bölge Müdürlüğü, Mardin, Midyat ve çevre ilçelerde akşam saatlerinden itibaren etkili olması beklenen yağışlara karşı uyarı yayımladı.",
    imageUrl: "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?w=1200&auto=format&fit=crop&q=80",
    category: "Gündem",
    categorySlug: "gundem",
    tags: ["Meteoroloji", "Hava Durumu", "Midyat"],
    headlineType: "MAIN",
    order: 12,
    agency: "İHA",
    author: { name: "Haber Masası" },
    views: 38210,
    isPublished: true,
    createdAt: hoursAgo(11),
  },
  {
    id: "news_m_13",
    title: "Yerli Teknoloji ve Yazılım Merkezlerinde Genç Mühendis İstihdamı Artıyor",
    slug: "yerli-teknoloji-merkezlerinde-genc-muhendis-istihdami",
    summary:
      "Teknoparklarda yapay zeka ve siber güvenlik alanlarında yeni Ar-Ge ofisleri açılırken üniversite iş birlikleri genişliyor.",
    content:
      "Sanayi ve Teknoloji Bakanlığı verilerine göre Türkiye genelindeki teknoparklarda faaliyet gösteren yazılım firmalarının ihracatı yeni rekor kırdı.",
    imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&auto=format&fit=crop&q=80",
    category: "Ekonomi",
    categorySlug: "ekonomi",
    tags: ["Teknoloji", "Yazılım", "Gençlik"],
    headlineType: "MAIN",
    order: 13,
    agency: "Özel Haber",
    author: { name: "Teknoloji Masası" },
    views: 31420,
    isPublished: true,
    createdAt: hoursAgo(12),
  },
  {
    id: "news_m_14",
    title: "Midyat Gastronomi Rotaları Yerli ve Yabancı Ziyaretçilerden Yoğun İlgi Görüyor",
    slug: "midyat-gastronomi-rotalari-yogun-ilgi-goruyor",
    summary:
      "Süryani kahvesi, kiliçe çöreği, kaburga dolması ve acur turşusu sonbahar turlarının gözde durakları oldu.",
    content:
      "Tarihi taş sokakları kadar zengin mutfak kültürüyle de öne çıkan Midyat'ta konaklama tesislerinin doluluk oranı üst seviyeye ulaştı.",
    imageUrl: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&auto=format&fit=crop&q=80",
    category: "Yaşam",
    categorySlug: "magazin",
    tags: ["Gastronomi", "Midyat", "Turizm", "Yaşam"],
    headlineType: "MAIN",
    order: 14,
    agency: "DHA",
    author: { name: "Yaşam Servisi" },
    views: 24610,
    isPublished: true,
    createdAt: hoursAgo(13),
  },
  {
    id: "news_m_15",
    title: "Eski Midyat Sokak Sağlıklaştırma Projesinde 2. Etap Restorasyonu Başladı",
    slug: "eski-midyat-sokak-sagliklastirma-ikinci-etap",
    summary:
      "Tarihi dokuyu koruma amacıyla sarı kalker taş cephelerde aslına uygun temizlik ve onarım çalışmaları sürüyor.",
    content:
      "Eski Midyat'ın tarihi siluetini gelecek kuşaklara aktarmak amacıyla yürütülen cephe sağlıklaştırma çalışmalarının ikinci etabına geçildi.",
    imageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&auto=format&fit=crop&q=80",
    category: "Midyat & Yerel",
    categorySlug: "yerel",
    tags: ["Restorasyon", "Eski Midyat", "Mimarlık"],
    headlineType: "MAIN",
    order: 15,
    agency: "Özel Haber",
    author: { name: "Midyat Muhabir Masası" },
    views: 19830,
    isPublished: true,
    createdAt: hoursAgo(14),
  },
];

export const mockSurmansetNews: NewsItem[] = [
  {
    id: "news_s_01",
    title: "TBMM Genel Kurulunda Yeni Ekonomi ve Konut Kredisi Düzenlemesi Görüşülüyor",
    slug: "tbmm-yeni-ekonomi-ve-konut-kredisi-duzenlemesi",
    summary: "İlk kez ev sahibi olacak vatandaşlara yönelik yeni kredi ve vergi düzenlemeleri Meclis gündeminde.",
    content: "TBMM Genel Kurulunda finansal erişimi kolaylaştıracak yeni yasa teklifinin maddeleri görüşülüyor.",
    imageUrl: "https://images.unsplash.com/photo-1555848962-6e79363ec58f?w=900&auto=format&fit=crop&q=80",
    category: "Siyaset",
    categorySlug: "siyaset",
    tags: ["TBMM", "Konut", "Siyaset"],
    headlineType: "SURMANSET",
    order: 1,
    agency: "AA",
    author: { name: "Ankara Bürosu" },
    views: 41250,
    isPublished: true,
    createdAt: minutesAgo(40),
  },
  {
    id: "news_s_02",
    title: "Altın Piyasasında Yeni Haftaya Hareketli Başlangıç: Kuyumculardan Değerlendirme",
    slug: "altin-piyasasinda-hareketli-baslangic",
    summary: "Küresel ons fiyatındaki dalgalanma iç piyasada gram ve çeyrek altın fiyatlarına doğrudan yansıdı.",
    content: "Midyat kuyumcular çarşısında esnaf, kısa vadeli dalgalanmalar yerine uzun vadeli tasarruf yaklaşımının öne çıktığını belirtti.",
    imageUrl: "https://images.unsplash.com/photo-1610375461246-83df859d849d?w=900&auto=format&fit=crop&q=80",
    category: "Ekonomi",
    categorySlug: "ekonomi",
    tags: ["Altın", "Ekonomi", "Piyasa"],
    headlineType: "SURMANSET",
    order: 2,
    agency: "İHA",
    author: { name: "Ekonomi Masası" },
    views: 58920,
    isPublished: true,
    createdAt: minutesAgo(75),
  },
  {
    id: "news_s_03",
    title: "A Milli Futbol Takımı Aday Kadrosu Açıklandı: Genç İsimler İlk Kez Listede",
    slug: "a-milli-futbol-takimi-aday-kadrosu-aciklandi",
    summary: "Avrupa maçları öncesi açıklanan 26 kişilik kadroda yükselen form grafiğiyle dikkat çeken genç oyuncular yer aldı.",
    content: "A Milli Futbol Takımının önümüzdeki iki uluslararası karşılaşma için belirlenen aday kadrosu TFF tarafından duyuruldu.",
    imageUrl: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=900&auto=format&fit=crop&q=80",
    category: "Spor",
    categorySlug: "spor",
    tags: ["Milli Takım", "Futbol", "Spor"],
    headlineType: "SURMANSET",
    order: 3,
    agency: "DHA",
    author: { name: "Spor Servisi" },
    views: 31280,
    isPublished: true,
    createdAt: minutesAgo(110),
  },
  {
    id: "news_s_04",
    title: "Midyat Devlet Hastanesine Yeni Uzman Hekimler ve Modern Görüntüleme Cihazı",
    slug: "midyat-devlet-hastanesine-yeni-uzman-hekimler",
    summary: "İlçede sağlık kapasitesini güçlendiren yeni atamalarla poliklinik randevu süreleri kısalıyor.",
    content: "Midyat Devlet Hastanesinde kardiyoloji, göz hastalıkları ve nöroloji branşlarında göreve başlayan yeni uzman hekimler hasta kabulüne başladı.",
    imageUrl: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=900&auto=format&fit=crop&q=80",
    category: "Midyat & Yerel",
    categorySlug: "yerel",
    tags: ["Midyat", "Sağlık", "Hastane"],
    headlineType: "SURMANSET",
    order: 4,
    agency: "Özel Haber",
    author: { name: "Midyat Muhabir Masası" },
    views: 27430,
    isPublished: true,
    createdAt: minutesAgo(130),
  },
];

export const mockBreakingNews: NewsItem[] = [
  {
    id: "news_f_01",
    title: "Midyat-Mardin Karayolunda Bakım Çalışması Nedeniyle Tek Şerit Uygulaması",
    slug: "midyat-mardin-karayolunda-bakim-calismasi",
    summary: "Karayolları ekipleri asfalt yenileme çalışmaları nedeniyle sürücüleri dikkatli olmaları konusunda uyardı.",
    content: "Midyat-Mardin devlet karayolunun 12. kilometresinde yürütülen asfalt bakım çalışması nedeniyle trafik akışı kontrollü sağlanıyor.",
    imageUrl: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=1200&auto=format&fit=crop&q=80",
    category: "Midyat & Yerel",
    categorySlug: "yerel",
    tags: ["Son Dakika", "Midyat", "Trafik"],
    headlineType: "FLASH",
    order: 1,
    agency: "Özel Haber",
    author: { name: "İstihbarat Masası" },
    views: 16540,
    isPublished: true,
    createdAt: minutesAgo(10),
  },
  {
    id: "news_f_02",
    title: "TCMB Haftalık Para ve Banka İstatistikleri Yayımlandı: Rezervlerde Artış Sürüyor",
    slug: "tcmb-haftalik-istatistikler-rezerv-artisi",
    summary: "Merkez Bankası brüt rezervleri haftalık bazda yükselişini sürdürerek son ayların en yüksek bandına ulaştı.",
    content: "Türkiye Cumhuriyet Merkez Bankası tarafından yayımlanan haftalık para ve banka istatistiklerine göre toplam rezervlerde artış kaydedildi.",
    imageUrl: "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=1200&auto=format&fit=crop&q=80",
    category: "Ekonomi",
    categorySlug: "ekonomi",
    tags: ["Son Dakika", "TCMB", "Ekonomi"],
    headlineType: "FLASH",
    order: 2,
    agency: "AA",
    author: { name: "Ekonomi Masası" },
    views: 12400,
    isPublished: true,
    createdAt: minutesAgo(18),
  },
  {
    id: "news_f_03",
    title: "Bölgede Akşam Saatlerinden İtibaren Sağanak Yağış Bekleniyor: Ekipler Teyakkuzda",
    slug: "bolgede-aksam-saatlerinde-saganak-yagis-bekleniyor",
    summary: "Belediye ve AFAD ekipleri muhtemel su taşkınlarına karşı mazgal temizliği ve saha kontrollerini tamamladı.",
    content: "Meteoroloji uyarılarının ardından Midyat Belediyesi fen işleri ve itfaiye ekipleri ilçe genelinde kritik noktalarda önlem aldı.",
    imageUrl: "https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?w=1200&auto=format&fit=crop&q=80",
    category: "Gündem",
    categorySlug: "gundem",
    tags: ["Son Dakika", "Hava Durumu", "Midyat"],
    headlineType: "FLASH",
    order: 3,
    agency: "İHA",
    author: { name: "Haber Masası" },
    views: 14900,
    isPublished: true,
    createdAt: minutesAgo(35),
  },
  {
    id: "news_f_04",
    title: "Süper Lig'de Haftanın Kritik Maçlarını Yönetecek Hakemler Açıklandı",
    slug: "super-ligde-haftanin-hakemleri-aciklandi",
    summary: "TFF Merkez Hakem Kurulu hafta sonu oynanacak karşılaşmaların hakem atamalarını paylaştı.",
    content: "Türkiye Futbol Federasyonu Merkez Hakem Kurulu, ligde haftanın açılış ve kapanış maçlarında düdük çalacak hakem kadrolarını açıkladı.",
    imageUrl: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=1200&auto=format&fit=crop&q=80",
    category: "Spor",
    categorySlug: "spor",
    tags: ["Son Dakika", "Süper Lig", "Spor"],
    headlineType: "FLASH",
    order: 4,
    agency: "DHA",
    author: { name: "Spor Servisi" },
    views: 15800,
    isPublished: true,
    createdAt: minutesAgo(50),
  },
];

export const mockNormalNews: NewsItem[] = [
  {
    id: "news_n_01",
    title: "Avrupa Birliğinden Akdeniz ve Orta Doğu Enerji Koridoru Raporu",
    slug: "ab-akdeniz-ve-orta-dogu-enerji-koridoru-raporu",
    summary: "Uluslararası enerji güvenliği toplantısında Türkiye'nin transit merkez rolü bir kez daha ön plana çıktı.",
    content: "Brüksel'de yayımlanan yeni enerji arz güvenliği raporunda doğalgaz ve yenilenebilir enerji iletim hatlarında bölgesel iş birliğinin önemi vurgulandı.",
    imageUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=900&auto=format&fit=crop&q=80",
    category: "Dünya",
    categorySlug: "dunya",
    tags: ["Dünya", "Enerji", "Avrupa"],
    headlineType: "NORMAL",
    order: 1,
    agency: "AA",
    author: { name: "Dış Haberler" },
    views: 17650,
    isPublished: true,
    createdAt: minutesAgo(80),
  },
  {
    id: "news_n_02",
    title: "Midyat Kırsalında Kaçak Kazı Yapan Şüpheliler Jandarma Takibiyle Yakalandı",
    slug: "midyat-kirsalinda-kacak-kazi-operasyonu",
    summary: "Tarihi eser kaçakçılığına yönelik operasyonda izinsiz kazı malzemeleri ele geçirildi, 3 şüpheli hakkında işlem başlatıldı.",
    content: "Mardin İl Jandarma Komutanlığı ekipleri, Midyat kırsalındaki sit alanında izinsiz kazı yapıldığı ihbarı üzerine operasyon düzenledi.",
    imageUrl: "https://images.unsplash.com/photo-1453873531674-2151bcd01707?w=900&auto=format&fit=crop&q=80",
    category: "Asayiş",
    categorySlug: "asayis",
    tags: ["Asayiş", "Jandarma", "Midyat"],
    headlineType: "NORMAL",
    order: 2,
    agency: "İHA",
    author: { name: "Asayiş Masası" },
    views: 21400,
    isPublished: true,
    createdAt: minutesAgo(150),
  },
  {
    id: "news_n_03",
    title: "Midyatlı Öğrenciler Bölge Bilim Olimpiyatlarından Madalya ile Döndü",
    slug: "midyatli-ogrenciler-bilim-olimpiyatlarindan-madalya-ile-dondu",
    summary: "Robotik kodlama ve yenilenebilir enerji projeleriyle yarışan lise takımları jüri özel ödülüne layık görüldü.",
    content: "Bölge finalinde Midyat'ı temsil eden lise öğrencileri, tarımsal sulamada yapay zeka destekli nem ölçüm projesiyle birincilik ödülü kazandı.",
    imageUrl: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=900&auto=format&fit=crop&q=80",
    category: "Eğitim",
    categorySlug: "egitim",
    tags: ["Eğitim", "Bilim", "Midyat"],
    headlineType: "NORMAL",
    order: 3,
    agency: "Özel Haber",
    author: { name: "Eğitim Servisi" },
    views: 19300,
    isPublished: true,
    createdAt: minutesAgo(195),
  },
  {
    id: "news_n_04",
    title: "Uluslararası Midyat Kültür ve Taş İşçiliği Sempozyumu Başlıyor",
    slug: "uluslararasi-midyat-kultur-ve-tas-isciligi-sempozyumu",
    summary: "Üç gün sürecek etkinliklerde mimarlar, sanat tarihçileri ve yerel taş ustaları panellerde buluşacak.",
    content: "Midyat'ın yüzlerce yıllık kalker taşı mimarisini ve el sanatlarını uluslararası akademik çevrelerde tanıtmayı amaçlayan sempozyum yarın başlıyor.",
    imageUrl: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=900&auto=format&fit=crop&q=80",
    category: "Kültür & Sanat",
    categorySlug: "kultur-sanat",
    tags: ["Kültür", "Sanat", "Sempozyum", "Midyat"],
    headlineType: "NORMAL",
    order: 4,
    agency: "Özel Haber",
    author: { name: "Kültür Masası" },
    views: 16200,
    isPublished: true,
    createdAt: minutesAgo(250),
  },
  {
    id: "news_n_05",
    title: "Küresel İklim Zirvesinde Kuraklıkla Mücadele Fonu Kararı Çıktı",
    slug: "kuresel-iklim-zirvesinde-kuraklikla-mucadele-fonu",
    summary: "Akdeniz ve Mezopotamya havzasında sürdürülebilir su yönetimi projelerine yeni uluslararası kaynak ayrıldı.",
    content: "Birleşmiş Milletler iklim temsilcilerinin katıldığı zirvede kuraklık riski yüksek bölgeler için tarımsal adaptasyon fonu onaylandı.",
    imageUrl: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=900&auto=format&fit=crop&q=80",
    category: "Dünya",
    categorySlug: "dunya",
    tags: ["Dünya", "İklim", "Tarım"],
    headlineType: "NORMAL",
    order: 5,
    agency: "AA",
    author: { name: "Dış Haberler" },
    views: 13900,
    isPublished: true,
    createdAt: minutesAgo(320),
  },
  {
    id: "news_n_06",
    title: "Tarihi Gelüşke Hanı'nda Sabah Kahvesi Geleneği Nesilden Nesile Aktarılıyor",
    slug: "geluske-haninda-sabah-kahvesi-gelenegi",
    summary: "Esnafın güne kakuleli kahve ve sohbetle başladığı tarihi han, şehrin yaşayan hafızası olmaya devam ediyor.",
    content: "Eski Midyat çarşısının kalbinde yer alan tarihi Gelüşke Hanı, sabahın ilk ışıklarıyla birlikte hem esnafı hem de fotoğraf tutkunlarını ağırlıyor.",
    imageUrl: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=900&auto=format&fit=crop&q=80",
    category: "Yaşam",
    categorySlug: "magazin",
    tags: ["Yaşam", "Kahve", "Gelüşke Hanı", "Midyat"],
    headlineType: "NORMAL",
    order: 6,
    agency: "Özel Haber",
    author: { name: "Yaşam Servisi" },
    views: 20100,
    isPublished: true,
    createdAt: minutesAgo(405),
  },
];

export const mockAllNews: NewsItem[] = [
  ...mockMainHeadlines,
  ...mockSurmansetNews,
  ...mockBreakingNews,
  ...mockNormalNews,
];

export const mockColumnists: Columnist[] = [
  {
    id: "col_01",
    name: "Cemil Güler",
    slug: "cemil-guler",
    title: "Pusula",
    newspaperRole: "Başyazar & Siyasi Analist",
    avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop&q=80",
    bio: "30 yıllık gazetecilik tecrübesiyle bölge siyaseti, meclis kulisleri ve yerel yönetim analizleri kaleme almaktadır.",
    latestColumn: {
      id: "art_01",
      columnistId: "col_01",
      title: "Ankara'dan Midyat'a Yerel Yönetim ve Yatırım Beklentileri",
      slug: "ankaradan-midyata-yerel-yonetim-beklentileri",
      summary: "Yeni dönemde belediyelerin altyapı, tarihi doku ve genç istihdamı başlıklarında atacağı adımlar şehrin kaderini belirleyecek.",
      content: "Siyasetin gerçek sınavı kürsülerdeki konuşmalarda değil, vatandaşın gündelik hayatına dokunan somut hizmetlerde verilir.\n\nMidyat gibi hem hızla büyüyen hem de binlerce yıllık tarihi mirası sırtında taşıyan bir ilçede planlama, günü kurtaran çözümlerden fazlasını gerektirir.",
      createdAt: hoursAgo(4),
      views: 14250,
    },
    columns: [
      {
        id: "art_01",
        columnistId: "col_01",
        title: "Ankara'dan Midyat'a Yerel Yönetim ve Yatırım Beklentileri",
        slug: "ankaradan-midyata-yerel-yonetim-beklentileri",
        summary: "Yeni dönemde belediyelerin altyapı, tarihi doku ve genç istihdamı başlıklarında atacağı adımlar şehrin kaderini belirleyecek.",
        content: "Siyasetin gerçek sınavı kürsülerdeki konuşmalarda değil, vatandaşın gündelik hayatına dokunan somut hizmetlerde verilir.\n\nMidyat gibi hem hızla büyüyen hem de binlerce yıllık tarihi mirası sırtında taşıyan bir ilçede planlama, günü kurtaran çözümlerden fazlasını gerektirir.",
        createdAt: hoursAgo(4),
        views: 14250,
      },
      {
        id: "art_02",
        columnistId: "col_01",
        title: "Meclis Kulislerinde Yeni Dönem Dengeleri",
        slug: "meclis-kulislerinde-yeni-donem-dengeleri",
        summary: "Yasama yılındaki kritik ekonomi ve yargı paketleri partilerin gündemini nasıl şekillendiriyor?",
        content: "Başkentte yeni haftaya girilirken komisyon sıralarından gelen haberler yoğun bir mesaiye işaret ediyor.\n\nVatandaşın öncelikli gündemi hayat pahalılığı ve istihdam.",
        createdAt: daysAgo(4),
        views: 9840,
      },
    ],
  },
  {
    id: "col_02",
    name: "Dr. Zeynep Bilgin",
    slug: "dr-zeynep-bilgin",
    title: "Piyasa Notları",
    newspaperRole: "Ekonomi Yazarı",
    avatarUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&auto=format&fit=crop&q=80",
    bio: "Finans uzmanı ve akademisyen. Makroekonomi, enflasyon, yerel ticaret ve tasarruf yönetimi üzerine yazıyor.",
    latestColumn: {
      id: "art_03",
      columnistId: "col_02",
      title: "Enflasyonla Mücadelede Esnaf ve Reel Sektörün Yol Haritası",
      slug: "enflasyonla-mucadelede-esnaf-yol-haritasi",
      summary: "Faiz patikası ve kredi koşullarını doğru okumak, küçük işletmelerin nakit akışını korumasında belirleyici olacak.",
      content: "Sıkı para politikasının etkilerini hem büyük sanayi kuruluşları hem de Anadolu'daki küçük esnaf yakından hissediyor.",
      createdAt: hoursAgo(6),
      views: 18910,
    },
    columns: [
      {
        id: "art_03",
        columnistId: "col_02",
        title: "Enflasyonla Mücadelede Esnaf ve Reel Sektörün Yol Haritası",
        slug: "enflasyonla-mucadelede-esnaf-yol-haritasi",
        summary: "Faiz patikası ve kredi koşullarını doğru okumak, küçük işletmelerin nakit akışını korumasında belirleyici olacak.",
        content: "Sıkı para politikasının etkilerini hem büyük sanayi kuruluşları hem de Anadolu'daki küçük esnaf yakından hissediyor.",
        createdAt: hoursAgo(6),
        views: 18910,
      },
      {
        id: "art_04",
        columnistId: "col_02",
        title: "Altın ve Dövizde Dalgalanma: Tasarruf Sahibi Ne Yapmalı?",
        slug: "altin-ve-dovizde-dalgalanma-tasarruf-sahibi",
        summary: "Küresel piyasalardaki jeopolitik fiyatlamalar karşısında sepet çeşitliliğinin önemi artıyor.",
        content: "Finansal okuryazarlığın en temel kuralı tek bir enstrümana bağlı kalmamaktır.",
        createdAt: daysAgo(5),
        views: 12100,
      },
    ],
  },
  {
    id: "col_03",
    name: "Murat Aslan",
    slug: "murat-aslan",
    title: "Taş ve Zaman",
    newspaperRole: "Kültür & Tarih Yazarı",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80",
    bio: "Midyat ve Turabdin tarihi araştırmacısı, yazar ve belgesel danışmanı.",
    latestColumn: {
      id: "art_05",
      columnistId: "col_03",
      title: "Kadim Sokakların Dili: Midyat Taş Konaklarında Saklı Hafıza",
      slug: "kadim-sokaklarin-dili-midyat-tas-konaklari",
      summary: "Sarı kalker taşının oyulmasıyla yükselen asırlık konaklar, bir arada yaşama kültürünün en somut anıtlarıdır.",
      content: "Midyat sokaklarında gün batımına doğru yürüdüğünüzde, taş duvarlara vuran ışık size yalnızca bir mimari değil, yüzlerce yıllık ortak bir hikaye fısıldar.",
      createdAt: hoursAgo(10),
      views: 11650,
    },
    columns: [
      {
        id: "art_05",
        columnistId: "col_03",
        title: "Kadim Sokakların Dili: Midyat Taş Konaklarında Saklı Hafıza",
        slug: "kadim-sokaklarin-dili-midyat-tas-konaklari",
        summary: "Sarı kalker taşının oyulmasıyla yükselen asırlık konaklar, bir arada yaşama kültürünün en somut anıtlarıdır.",
        content: "Midyat sokaklarında gün batımına doğru yürüdüğünüzde, taş duvarlara vuran ışık size yalnızca bir mimari değil, yüzlerce yıllık ortak bir hikaye fısıldar.",
        createdAt: hoursAgo(10),
        views: 11650,
      },
      {
        id: "art_06",
        columnistId: "col_03",
        title: "Turabdin Platosunda Taş Ustalarının İzinde",
        slug: "turabdin-platosunda-tas-ustalarinin-izinde",
        summary: "Kuşaktan kuşağa aktarılan taş oyma zanaatının genç çıraklarla yaşatılması neden hayati?",
        content: "Midyat taşını benzersiz kılan şey, ocaktan çıktığında yumuşak olup zamanla havayla temas ederek sertleşmesidir.",
        createdAt: daysAgo(6),
        views: 8720,
      },
    ],
  },
  {
    id: "col_04",
    name: "Av. Serkan Yılmaz",
    slug: "av-serkan-yilmaz",
    title: "Hukuk ve Adalet",
    newspaperRole: "Hukuk Danışmanı & Yazar",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80",
    bio: "Basın hukuku, tüketici hakları ve dijital dünyada kişisel verilerin korunması üzerine yazıyor.",
    latestColumn: {
      id: "art_07",
      columnistId: "col_04",
      title: "Dijital Çağda Kişisel Veri, Sosyal Medya ve Basın Özgürlüğü",
      slug: "dijital-cagda-kisisel-veri-ve-basin-ozgurlugu",
      summary: "Sosyal medya paylaşımlarında hakaret, dezenformasyon ve kişisel verilerin korunmasına dair bilmeniz gerekenler.",
      content: "Bilgiye erişimin saniyelere indiği dijital çağda sorumluluk bilinci de aynı ölçüde önem kazanıyor.",
      createdAt: hoursAgo(15),
      views: 8120,
    },
    columns: [
      {
        id: "art_07",
        columnistId: "col_04",
        title: "Dijital Çağda Kişisel Veri, Sosyal Medya ve Basın Özgürlüğü",
        slug: "dijital-cagda-kisisel-veri-ve-basin-ozgurlugu",
        summary: "Sosyal medya paylaşımlarında hakaret, dezenformasyon ve kişisel verilerin korunmasına dair bilmeniz gerekenler.",
        content: "Bilgiye erişimin saniyelere indiği dijital çağda sorumluluk bilinci de aynı ölçüde önem kazanıyor.",
        createdAt: hoursAgo(15),
        views: 8120,
      },
      {
        id: "art_08",
        columnistId: "col_04",
        title: "İnternet Alışverişlerinde Tüketici Hakları ve İade Süreçleri",
        slug: "internet-alisverislerinde-tuketici-haklari",
        summary: "Cayma hakkı, ayıplı mal bildirimi ve Tüketici Hakem Heyetine başvuru rehberi.",
        content: "Mesafeli satış sözleşmelerinde tüketicilerin 14 gün içinde gerekçe göstermeksizin cayma hakkı yasayla güvence altındadır.",
        createdAt: daysAgo(7),
        views: 6450,
      },
    ],
  },
  {
    id: "col_05",
    name: "Emine Taşçı",
    slug: "emine-tasci",
    title: "Toplum ve İnsan",
    newspaperRole: "Sosyolog & Eğitim Yazarı",
    avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80",
    bio: "Eğitimde fırsat eşitliği, kırsal kalkınma ve toplumsal değişim odaklı analizler yazıyor.",
    latestColumn: {
      id: "art_09",
      columnistId: "col_05",
      title: "Köy Okullarından Bilim Olimpiyatlarına: Bir Başarı Hikayesi",
      slug: "koy-okullarindan-bilim-olimpiyatlarina",
      summary: "Midyatlı öğrencilerin bilim ve teknoloji yarışmalarındaki dereceleri geleceğe dair umudumuzu büyütüyor.",
      content: "Fırsat eşitliği ve doğru rehberlik buluştuğunda bu toprakların gençlerinin başaramayacağı hiçbir şey yoktur.",
      createdAt: hoursAgo(20),
      views: 11430,
    },
    columns: [
      {
        id: "art_09",
        columnistId: "col_05",
        title: "Köy Okullarından Bilim Olimpiyatlarına: Bir Başarı Hikayesi",
        slug: "koy-okullarindan-bilim-olimpiyatlarina",
        summary: "Midyatlı öğrencilerin bilim ve teknoloji yarışmalarındaki dereceleri geleceğe dair umudumuzu büyütüyor.",
        content: "Fırsat eşitliği ve doğru rehberlik buluştuğunda bu toprakların gençlerinin başaramayacağı hiçbir şey yoktur.",
        createdAt: hoursAgo(20),
        views: 11430,
      },
      {
        id: "art_10",
        columnistId: "col_05",
        title: "Kırsalda Kadın Kooperatifleri ve Üretimin Gücü",
        slug: "kirsalda-kadin-kooperatifleri-ve-uretimin-gucu",
        summary: "Yöresel ürünleri markalaştıran kadın girişimciler yerel ekonomiye yeni bir soluk getiriyor.",
        content: "Midyat ve çevresinde kurulan kadın üretim kooperatifleri hem aile bütçesine katkı sağlıyor hem de yöresel tatları kayıt altına alıyor.",
        createdAt: daysAgo(8),
        views: 7890,
      },
    ],
  },
  {
    id: "col_06",
    name: "Hasan Çelebi",
    slug: "hasan-celebi",
    title: "Yeşil Saha",
    newspaperRole: "Spor Müdürü & Yorumcu",
    avatarUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&auto=format&fit=crop&q=80",
    bio: "Bölgesel ligler, altyapı sporları ve futbol taktik analizleriyle Midyat sporunun nabzını tutuyor.",
    latestColumn: {
      id: "art_11",
      columnistId: "col_06",
      title: "Anadolu Kulüplerinin Kurtuluş Reçetesi: Altyapı ve Sabır",
      slug: "anadolu-kuluplerinin-kurtulus-recetesi-altyapi",
      summary: "Günübirlik transferler yerine kendi gençlerini yetiştiren kulüpler sahada da mali tabloda da kazanıyor.",
      content: "Bölgesel liglerde ve profesyonel kulüplerde kalıcı başarının yolu disiplinli bir altyapı planlamasından geçer.",
      createdAt: daysAgo(1),
      views: 15320,
    },
    columns: [
      {
        id: "art_11",
        columnistId: "col_06",
        title: "Anadolu Kulüplerinin Kurtuluş Reçetesi: Altyapı ve Sabır",
        slug: "anadolu-kuluplerinin-kurtulus-recetesi-altyapi",
        summary: "Günübirlik transferler yerine kendi gençlerini yetiştiren kulüpler sahada da mali tabloda da kazanıyor.",
        content: "Bölgesel liglerde ve profesyonel kulüplerde kalıcı başarının yolu disiplinli bir altyapı planlamasından geçer.",
        createdAt: daysAgo(1),
        views: 15320,
      },
      {
        id: "art_12",
        columnistId: "col_06",
        title: "Hafta Sonu Maç Analizi: Orta Saha Direnci Maçı Belirleyecek",
        slug: "hafta-sonu-mac-analizi-orta-saha-direnci",
        summary: "Kritik karşılaşma öncesi iki takımın taktik dizilişleri ve öne çıkan oyuncuları.",
        content: "İç saha avantajını doğru kullanan taraf 3 puana çok yakın olacak.",
        createdAt: daysAgo(9),
        views: 9410,
      },
    ],
  },
];

export const mockPhotoGalleries: PhotoGalleryItem[] = [
  {
    id: "gal_01",
    title: "Midyat'ın Asırlık Taş Konakları Gün Batımında Görüntülendi",
    slug: "midyatin-asirlik-tas-konaklari-gun-batimi",
    description: "Sarı kalker taşının eşsiz mimarisi ve eski Midyat sokaklarından özel kareler.",
    coverImage: "https://images.unsplash.com/photo-1548625361-155de6c7f54d?w=900&auto=format&fit=crop&q=80",
    category: "Foto Galeri",
    itemCount: 4,
    views: 34120,
    createdAt: hoursAgo(3),
    photos: [
      { url: "https://images.unsplash.com/photo-1548625361-155de6c7f54d?w=1200&auto=format&fit=crop&q=80", caption: "Eski Midyat kent silueti ve taş konaklar" },
      { url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&auto=format&fit=crop&q=80", caption: "Oyma taş işçilikli tarihi konak avlusu" },
      { url: "https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?w=1200&auto=format&fit=crop&q=80", caption: "Tarihi geçitler ve kemerli dar sokaklar" },
      { url: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=1200&auto=format&fit=crop&q=80", caption: "Geleneksel kakuleli Süryani kahvesi sunumu" },
    ],
  },
  {
    id: "gal_02",
    title: "Turabdin Bölgesinin Tarihi Manastırları ve Taş Kemerleri",
    slug: "turabdin-bolgesinin-tarihi-manastirlari",
    description: "Yüzyıllara meydan okuyan inanç merkezlerinden özel objektif kareleri.",
    coverImage: "https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?w=900&auto=format&fit=crop&q=80",
    category: "Foto Galeri",
    itemCount: 3,
    views: 28900,
    createdAt: daysAgo(1),
    photos: [
      { url: "https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?w=1200&auto=format&fit=crop&q=80", caption: "Mor Gabriel çevresindeki tarihi taş yapı" },
      { url: "https://images.unsplash.com/photo-1548625361-155de6c7f54d?w=1200&auto=format&fit=crop&q=80", caption: "Turabdin platosunda sabah ışığı" },
      { url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&auto=format&fit=crop&q=80", caption: "Asırlık taş kemer ve avlu mimarisi" },
    ],
  },
  {
    id: "gal_03",
    title: "Gümüş Tellerin Sanata Dönüşümü: Telkari Atölyelerinden Kareler",
    slug: "telkari-atolyelerinden-ozel-kareler",
    description: "Midyat çarşısındaki ustaların sabırla işlediği 925 ayar gümüş telkari eserleri.",
    coverImage: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=900&auto=format&fit=crop&q=80",
    category: "Foto Galeri",
    itemCount: 3,
    views: 21450,
    createdAt: daysAgo(2),
    photos: [
      { url: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=1200&auto=format&fit=crop&q=80", caption: "925 ayar gümüş tellerin el işçiliğiyle şekillenmesi" },
      { url: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=1200&auto=format&fit=crop&q=80", caption: "Geleneksel motiflerle hazırlanan telkari takılar" },
      { url: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=1200&auto=format&fit=crop&q=80", caption: "Midyat çarşısı vitrinlerinden özel tasarımlar" },
    ],
  },
];

export const mockVideoNews: VideoNewsItem[] = [
  {
    id: "vid_01",
    title: "Matiate Yeraltı Şehrindeki Yeni Tüneller İlk Kez Görüntülendi",
    slug: "matiate-yeralti-sehri-yeni-tunneller-video",
    summary: "Midyat'ın altında uzanan binlerce yıllık galerilerde süren kazı çalışmalarından özel görüntüler.",
    thumbnailUrl: "https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?w=900&auto=format&fit=crop&q=80",
    videoUrl: "",
    duration: "04:15",
    category: "Video Haber",
    views: 65400,
    createdAt: hoursAgo(5),
  },
  {
    id: "vid_02",
    title: "Gümüş Tellerin Dansı: 70 Yıllık Telkari Ustası Mesleğin Sırlarını Anlattı",
    slug: "gumus-tellerin-dansi-telkari-ustasi-video",
    summary: "Eski Midyat çarşısında yarım asrı aşan zanaat yolculuğu ve telkari sanatının incelikleri.",
    thumbnailUrl: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=900&auto=format&fit=crop&q=80",
    videoUrl: "",
    duration: "06:40",
    category: "Video Haber",
    views: 48200,
    createdAt: daysAgo(1),
  },
  {
    id: "vid_03",
    title: "Mezopotamya Ovasında Hasat Sezonu Havadan Görüntülendi",
    slug: "mezopotamya-ovasinda-hasat-sezonu-video",
    summary: "Midyat ve çevresindeki bereketli topraklarda süren buğday hasadından özel röportajlar.",
    thumbnailUrl: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=900&auto=format&fit=crop&q=80",
    videoUrl: "",
    duration: "03:10",
    category: "Video Haber",
    views: 29100,
    createdAt: daysAgo(2),
  },
];

export const mockAdBanners: AdBannerItem[] = [
  {
    id: "ad_01",
    title: "Üst Bant Reklam Alanı",
    placement: "HEADER_LEADERBOARD",
    imageUrl: "",
    targetUrl: "/kunye#reklam",
    altText: "Midyat Muhabir 728x90 Üst Reklam Alanı",
    dimensions: "728 × 90",
    isActive: true,
  },
  {
    id: "ad_02",
    title: "Manşet Altı Tam Genişlik Reklam",
    placement: "MANSET_ALTI",
    imageUrl: "",
    targetUrl: "/kunye#reklam",
    altText: "Midyat Muhabir 970x90 Manşet Altı Reklam Alanı",
    dimensions: "970 × 90",
    isActive: true,
  },
  {
    id: "ad_03",
    title: "Haber İçi Sponsorluk Alanı",
    placement: "IN_ARTICLE",
    imageUrl: "",
    targetUrl: "/kunye#reklam",
    altText: "Midyat Muhabir Haber İçi Sponsorluk Alanı",
    dimensions: "728 × 90",
    isActive: true,
  },
  {
    id: "ad_04",
    title: "Kenar Çubuğu Kare Reklam",
    placement: "SIDEBAR_TOP",
    imageUrl: "",
    targetUrl: "/kunye#reklam",
    altText: "Midyat Muhabir 300x250 Kenar Çubuğu Reklam Alanı",
    dimensions: "300 × 250",
    isActive: true,
  },
  {
    id: "ad_05",
    title: "Kenar Çubuğu Kule Reklam",
    placement: "SIDEBAR_STICKY",
    imageUrl: "",
    targetUrl: "/kunye#reklam",
    altText: "Midyat Muhabir 300x600 Kule Reklam Alanı",
    dimensions: "300 × 600",
    isActive: true,
  },
];

export const mockPharmacies: PharmacyItem[] = [
  { id: "ph_01", name: "Midyat Merkez Eczanesi", address: "Cumhuriyet Bulvarı No: 45 (Devlet Hastanesi Karşısı)", phone: "0482 462 10 10", latitude: 37.4185, longitude: 41.3650, isDuty: true, dutyDate: hoursAgo(1) },
  { id: "ph_02", name: "Estel Eczanesi", address: "Hükümet Konağı Yanı, Estel", phone: "0482 462 20 20", latitude: 37.4212, longitude: 41.3420, isDuty: true, dutyDate: hoursAgo(1) },
  { id: "ph_03", name: "Mor Gabriel Eczanesi", address: "Midyat Çarşısı Kuyumcular Girişi", phone: "0482 462 30 30", latitude: 37.4140, longitude: 41.3860, isDuty: true, dutyDate: hoursAgo(1) },
  { id: "ph_04", name: "Şifa Eczanesi", address: "Bağlar Mahallesi Yeni Cadde", phone: "0482 462 40 40", latitude: 37.4165, longitude: 41.3580, isDuty: false, dutyDate: hoursAgo(1) },
];

export const mockCondolences: CondolenceItem[] = [
  {
    id: "cond_01",
    deceasedName: "Hanna Göktepe",
    dateOfDeath: hoursAgo(2),
    funeralTime: "Öğle Saati (Mor Gabriel Manastırı)",
    funeralAddress: "Yayvantepe Köyü Aile Mezarlığı",
    condolenceAddress: "Midyat Süryani Taziye Evi",
    contactName: "Yuhanon Göktepe (Oğlu)",
    contactPhone: "0532 999 99 99",
    notes: "Merhuma rahmet, kederli ailesine ve yakınlarına başsağlığı dileriz.",
  },
  {
    id: "cond_02",
    deceasedName: "Hacı Ahmet Akıncı",
    dateOfDeath: hoursAgo(5),
    funeralTime: "İkindi Namazı (Cevat Paşa Camii)",
    funeralAddress: "Estel Mezarlığı",
    condolenceAddress: "Estel Dörtyol Taziye Evi",
    contactName: "Mehmet Akıncı (Oğlu)",
    contactPhone: "0544 888 88 88",
    notes: "Cenazesi bugün kaldırılacaktır. Tüm akraba ve dostlara duyurulur.",
  },
  {
    id: "cond_03",
    deceasedName: "Fatma Kaya",
    dateOfDeath: daysAgo(1),
    funeralTime: "Öğle Namazı (Ulu Camii)",
    funeralAddress: "Cumhuriyet Mezarlığı",
    condolenceAddress: "Cumhuriyet Mahallesi Taziye Evi",
    contactName: "İbrahim Kaya (Eşi)",
    contactPhone: "0535 222 33 44",
    notes: "Merhumeye Allah'tan rahmet, ailesine sabır dileriz.",
  },
];

export const mockTouristPlaces: TouristPlaceItem[] = [
  {
    id: "tp_01",
    name: "Mor Gabriel Manastırı (Deyrulumur)",
    slug: "mor-gabriel-manastiri",
    history: "M.S. 397 yılında temelleri atılan Mor Gabriel Manastırı, dünyanın ayakta duran en eski Süryani Ortodoks manastırlarından biridir.",
    description: "Turabdin platosunun kalbinde, meşe ağaçlarıyla çevrili tarihi manastır eşsiz taş işçiliği ve mozaikleriyle ziyaretçilerini büyülüyor.",
    openingHours: "09:00 - 16:30",
    admissionFee: "Giriş Ücretli",
    address: "Güngören Köyü Yolu, Midyat / Mardin",
    latitude: 37.3167,
    longitude: 41.5333,
    images: ["https://images.unsplash.com/photo-1548625361-155de6c7f54d?w=800&auto=format&fit=crop&q=80"],
    category: "MONASTERY",
  },
  {
    id: "tp_02",
    name: "Midyat Devlet Konukevi",
    slug: "midyat-devlet-konukevi",
    history: "Geleneksel Midyat sivil mimarisinin en görkemli örneği olan 3 katlı tarihi taş konak, Süryani taş ustaları tarafından inşa edilmiştir.",
    description: "Tepeden tüm eski Midyat siluetini panoramik olarak izleyebileceğiniz anıtsal taş konak.",
    openingHours: "08:30 - 18:00",
    admissionFee: "Sembolik Giriş Ücreti",
    address: "Akçakaya Mahallesi, Eski Midyat",
    latitude: 37.418,
    longitude: 41.37,
    images: ["https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=80"],
    category: "HISTORICAL_HOUSE",
  },
  {
    id: "tp_03",
    name: "Matiate Yeraltı Şehri",
    slug: "matiate-yeralti-sehri",
    history: "Demir Çağı ve Roma dönemlerine uzanan, yer altındaki yüzlerce oda, ibadethane ve gizli tünellerden oluşan devasa yeraltı kompleksi.",
    description: "Dünyanın en geniş kesintisiz yeraltı şehirlerinden biri olarak kabul edilen Matiate kazı alanı.",
    openingHours: "09:00 - 17:00",
    admissionFee: "Müze Kart Geçerli",
    address: "Eski Midyat Merkez",
    latitude: 37.415,
    longitude: 41.365,
    images: ["https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?w=800&auto=format&fit=crop&q=80"],
    category: "OTHER",
  },
];
