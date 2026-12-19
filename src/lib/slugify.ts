const TURKISH_CHAR_MAP: Record<string, string> = {
  ç: "c",
  Ç: "c",
  ğ: "g",
  Ğ: "g",
  ı: "i",
  İ: "i",
  I: "i",
  ö: "o",
  Ö: "o",
  ş: "s",
  Ş: "s",
  ü: "u",
  Ü: "u",
};

/**
 * Türkçe karakterleri SEO uyumlu ASCII slug formatına dönüştürür.
 * Örn: "Şehirde Çağdaş Öğretim!" -> "sehirde-cagdas-ogretim"
 */
export function slugifyTr(input: string): string {
  const transliterated = input
    .trim()
    .split("")
    .map((ch) => TURKISH_CHAR_MAP[ch] ?? ch)
    .join("")
    .toLowerCase();

  const cleaned = transliterated
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return cleaned || `icerik-${Date.now()}`;
}

export function buildUniqueSlug(title: string, suffix?: string): string {
  const base = slugifyTr(title);
  if (!suffix) return base;
  return `${base}-${suffix}`;
}
