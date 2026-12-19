// src/lib/bookmarks.ts
// Okuyucunun yerel "Okuma Listesi" (localStorage tabanlı, oturum gerektirmez)

export interface SavedReadingItem {
  slug: string;
  title: string;
  category: string;
  imageUrl?: string;
  href: string;
  kind: "news" | "column";
  savedAt: string;
}

const STORAGE_KEY = "mm_saved_reading_list_v1";
export const BOOKMARK_EVENT = "mm-bookmarks-updated";

export function readBookmarks(): SavedReadingItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedReadingItem[]) : [];
  } catch {
    return [];
  }
}

export function isBookmarked(href: string): boolean {
  return readBookmarks().some((item) => item.href === href);
}

export function toggleBookmark(item: Omit<SavedReadingItem, "savedAt">): boolean {
  if (typeof window === "undefined") return false;
  const current = readBookmarks();
  const exists = current.some((entry) => entry.href === item.href);

  const next = exists
    ? current.filter((entry) => entry.href !== item.href)
    : [{ ...item, savedAt: new Date().toISOString() }, ...current].slice(0, 100);

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(BOOKMARK_EVENT));
  } catch {
    // quota exceeded
  }
  return !exists;
}

export function removeBookmark(href: string): SavedReadingItem[] {
  if (typeof window === "undefined") return [];
  const next = readBookmarks().filter((entry) => entry.href !== href);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(BOOKMARK_EVENT));
  } catch {
    // ignore
  }
  return next;
}

export function clearBookmarks(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event(BOOKMARK_EVENT));
}
