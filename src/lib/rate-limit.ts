// Kayar pencereli (Sliding Window) IP bazlı hafif hız sınırlayıcı (Rate Limiter)

interface RateEntry {
  timestamps: number[];
}

const globalRateStore = globalThis as unknown as {
  __mmRateLimitMap?: Map<string, RateEntry>;
};

const store = globalRateStore.__mmRateLimitMap ?? new Map<string, RateEntry>();
if (!globalRateStore.__mmRateLimitMap) {
  globalRateStore.__mmRateLimitMap = store;
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const windowStart = now - windowMs;

  const entry = store.get(key) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((t) => t > windowStart);

  if (entry.timestamps.length >= maxRequests) {
    const oldest = entry.timestamps[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    store.set(key, entry);
    return { allowed: false, retryAfterSec };
  }

  entry.timestamps.push(now);
  store.set(key, entry);

  // Bellek şişmesini önlemek için periyodik temizlik
  if (store.size > 2000) {
    for (const [k, v] of store.entries()) {
      if (v.timestamps.length === 0 || v.timestamps[v.timestamps.length - 1] < windowStart) {
        store.delete(k);
      }
    }
  }

  return { allowed: true, retryAfterSec: 0 };
}
