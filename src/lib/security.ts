// Merkezi Güvenlik Doğrulama Yardımcıları (OWASP XSS, Open Redirect, URL & Magic-Byte Kontrolleri)

/**
 * Yalnızca güvenli iç yönlendirme yollarına izin verir (Open Redirect koruması).
 * Örn: "/admin" -> "/admin", "https://evil.com" -> "/admin", "//evil.com" -> "/admin"
 */
export function sanitizeCallbackUrl(raw: string | null | undefined, fallback = "/admin"): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return fallback;
  }
  if (/^\/[a-zA-Z0-9/_?&=%.-]*$/.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

/**
 * Yalnızca http://, https:// veya / ile başlayan güvenli bağlantılara izin verir.
 * javascript:, data:, vbscript: gibi XSS vektörlerini reddeder.
 */
export function isSafeHttpOrRelativeUrl(raw: string | null | undefined): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function sanitizeUrl(raw: string | null | undefined, fallback = ""): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  return isSafeHttpOrRelativeUrl(trimmed) ? trimmed : fallback;
}

export function clampString(raw: unknown, maxLength: number): string {
  if (typeof raw !== "string") return "";
  return raw.trim().slice(0, maxLength);
}

export function isValidEmail(email: string): boolean {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Görsel dosyalarının gerçek ikili imzasını (Magic Bytes) doğrular.
 * Sahte Content-Type başlığı ile zararlı dosya yüklenmesini engeller.
 */
export function verifyImageMagicBytes(
  buffer: Buffer,
  declaredMime: string
): { valid: boolean; ext?: string } {
  if (buffer.length < 12) return { valid: false };

  // JPEG: FF D8 FF
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  const isPng =
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a;
  // WEBP: RIFF....WEBP
  const isWebp =
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP";
  // AVIF / ISO BMFF: ....ftypavif veya ....ftypavis
  const ftyp = buffer.subarray(4, 8).toString("ascii") === "ftyp";
  const brand = buffer.subarray(8, 12).toString("ascii");
  const isAvif = ftyp && (brand === "avif" || brand === "avis" || brand === "mif1");

  if (declaredMime === "image/jpeg" && isJpeg) return { valid: true, ext: "jpg" };
  if (declaredMime === "image/png" && isPng) return { valid: true, ext: "png" };
  if (declaredMime === "image/webp" && isWebp) return { valid: true, ext: "webp" };
  if (declaredMime === "image/avif" && isAvif) return { valid: true, ext: "avif" };

  return { valid: false };
}

/**
 * XML karakter kaçış yardımcısı (RSS & Google News XML Sitemap için)
 */
export function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
