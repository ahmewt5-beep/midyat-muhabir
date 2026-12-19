// Lightweight Supabase PostgREST + Storage client (zero extra bundle weight)

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") || "";
const SUPABASE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "";
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

export const hasSupabasePublic = Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);
export const hasSupabaseAdmin = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);

export async function supabaseSelect<T>(
  table: string,
  queryString = "select=*",
  options?: { revalidate?: number; useServiceRole?: boolean }
): Promise<T[] | null> {
  const apiKey =
    options?.useServiceRole && SUPABASE_SERVICE_ROLE_KEY
      ? SUPABASE_SERVICE_ROLE_KEY
      : SUPABASE_PUBLISHABLE_KEY;

  if (!SUPABASE_URL || !apiKey) return null;

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${queryString}`, {
      headers: {
        apikey: apiKey,
        Authorization: `Bearer ${apiKey}`,
        Accept: "application/json",
      },
      next: { revalidate: options?.revalidate ?? 60 },
    });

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
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) return null;

  const qs = filterQuery ? `?${filterQuery}` : "";
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}${qs}`, {
      method,
      headers: {
        apikey: SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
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
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) return null;

  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/${bucket}/${filePath}`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      "Content-Type": contentType,
      "x-upsert": "true",
    },
    body: new Uint8Array(buffer),
    cache: "no-store",
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Storage upload failed (${res.status}): ${errText}`);
  }

  return `${SUPABASE_URL}/storage/v1/object/public/${bucket}/${filePath}`;
}
