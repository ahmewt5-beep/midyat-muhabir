// Lightweight Supabase PostgREST + Storage client (Cloudflare Workers & Node.js native)
// Env değişkenleri Cloudflare Workers runtime secret uyumu için her istekte dinamik okunur.

export function getSupabaseUrl(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") || "";
}

export function getSupabasePublishableKey(): string {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    ""
  );
}

export function getSupabaseServiceRoleKey(): string {
  return process.env.SUPABASE_SERVICE_ROLE_KEY || "";
}

export function isSupabasePublicConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabasePublishableKey());
}

export function isSupabaseAdminConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabaseServiceRoleKey());
}

function buildSupabaseHeaders(
  apiKey: string,
  extra?: Record<string, string>
): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: apiKey,
    ...extra,
  };
  // Eski JWT tabanlı anahtarlar (eyJ...) Authorization: Bearer gerektirir;
  // yeni sb_publishable_ ve sb_secret_ anahtarları yalnızca apikey başlığı ile gönderilmelidir.
  if (!apiKey.startsWith("sb_")) {
    headers.Authorization = `Bearer ${apiKey}`;
  }
  return headers;
}

export async function supabaseSelect<T>(
  table: string,
  queryString = "select=*",
  options?: { revalidate?: number; useServiceRole?: boolean }
): Promise<T[] | null> {
  const supabaseUrl = getSupabaseUrl();
  const serviceKey = getSupabaseServiceRoleKey();
  const pubKey = getSupabasePublishableKey();
  const apiKey = options?.useServiceRole && serviceKey ? serviceKey : pubKey;

  if (!supabaseUrl || !apiKey) return null;

  try {
    const fetchOpts: RequestInit & { next?: { revalidate: number } } = {
      headers: buildSupabaseHeaders(apiKey, { Accept: "application/json" }),
    };

    if (options?.revalidate === 0 || options?.useServiceRole) {
      fetchOpts.cache = "no-store";
    } else {
      fetchOpts.next = { revalidate: options?.revalidate ?? 60 };
    }

    const res = await fetch(`${supabaseUrl}/rest/v1/${table}?${queryString}`, fetchOpts);

    if (!res.ok) {
      return null;
    }

    const data: unknown = await res.json();
    return Array.isArray(data) ? (data as T[]) : null;
  } catch {
    return null;
  }
}

export async function supabaseMutate<T>(
  table: string,
  method: "POST" | "PATCH" | "DELETE",
  body?: Record<string, unknown>,
  filterQuery?: string
): Promise<T[] | null> {
  const supabaseUrl = getSupabaseUrl();
  const serviceKey = getSupabaseServiceRoleKey();
  if (!supabaseUrl || !serviceKey) return null;

  const qs = filterQuery ? `?${filterQuery}` : "";
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/${table}${qs}`, {
      method,
      headers: buildSupabaseHeaders(serviceKey, {
        "Content-Type": "application/json",
        Prefer: "return=representation",
      }),
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Supabase REST error (${res.status}): ${errText}`);
    }

    if (res.status === 204) return [];
    const data: unknown = await res.json();
    return Array.isArray(data) ? (data as T[]) : [];
  } catch (error) {
    console.error(`[Supabase ${method} ${table}]`, error);
    throw error;
  }
}

export async function uploadToSupabaseStorage(
  bucket: string,
  filePath: string,
  buffer: Buffer,
  contentType: string
): Promise<string | null> {
  const supabaseUrl = getSupabaseUrl();
  const serviceKey = getSupabaseServiceRoleKey();
  if (!supabaseUrl || !serviceKey) return null;

  const res = await fetch(`${supabaseUrl}/storage/v1/object/${bucket}/${filePath}`, {
    method: "POST",
    headers: buildSupabaseHeaders(serviceKey, {
      "Content-Type": contentType,
      "x-upsert": "true",
    }),
    body: new Uint8Array(buffer),
    cache: "no-store",
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Storage upload failed (${res.status}): ${errText}`);
  }

  return `${supabaseUrl}/storage/v1/object/public/${bucket}/${filePath}`;
}
