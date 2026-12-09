import {
  STORAGE_KEYS,
  isBrowser,
  safeGetRaw,
  safeReadJson,
  safeWriteJson,
  type ProjectSnapshot,
} from "@/lib/storage";

const EVENT_NAME = "zvisory:saved:updated";

function emit(): void {
  if (!isBrowser()) return;
  window.dispatchEvent(new CustomEvent(EVENT_NAME));
}

function normalizeList(raw: unknown): ProjectSnapshot[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is ProjectSnapshot => Boolean(item && typeof item === "object" && "slug" in item))
    .map((item) => ({
      ...item,
      id: String(item.id || item.slug),
      slug: String(item.slug),
      title: item.title || "-",
      amenities: Array.isArray(item.amenities) ? item.amenities : [],
    }));
}

function matchesItem(item: ProjectSnapshot, idOrSlug: string): boolean {
  const target = idOrSlug.trim().toLowerCase();
  return item.slug.toLowerCase() === target || item.id.toLowerCase() === target;
}

export const savedPropertiesService = {
  getRaw(): string {
    return safeGetRaw(STORAGE_KEYS.SAVED, "[]");
  },

  parseRaw(raw: string): ProjectSnapshot[] {
    if (!raw || raw === "[]") return [];
    try {
      return normalizeList(JSON.parse(raw));
    } catch {
      return [];
    }
  },

  get(): ProjectSnapshot[] {
    return normalizeList(safeReadJson<unknown>(STORAGE_KEYS.SAVED, []));
  },

  has(idOrSlug: string): boolean {
    if (!idOrSlug) return false;
    return this.get().some((item) => matchesItem(item, idOrSlug));
  },

  add(snapshot: ProjectSnapshot): ProjectSnapshot[] {
    const current = this.get();
    if (current.some((item) => matchesItem(item, snapshot.slug))) {
      return current;
    }
    const next = [snapshot, ...current];
    safeWriteJson(STORAGE_KEYS.SAVED, next);
    emit();
    return next;
  },

  remove(idOrSlug: string): ProjectSnapshot[] {
    const next = this.get().filter((item) => !matchesItem(item, idOrSlug));
    safeWriteJson(STORAGE_KEYS.SAVED, next);
    emit();
    return next;
  },

  toggle(snapshot: ProjectSnapshot): { saved: boolean; items: ProjectSnapshot[] } {
    if (this.has(snapshot.slug) || this.has(snapshot.id)) {
      return { saved: false, items: this.remove(snapshot.slug) };
    }
    return { saved: true, items: this.add(snapshot) };
  },

  replaceAll(items: ProjectSnapshot[]): void {
    safeWriteJson(STORAGE_KEYS.SAVED, normalizeList(items));
    emit();
  },

  clear(): void {
    safeWriteJson(STORAGE_KEYS.SAVED, []);
    emit();
  },

  subscribe(callback: () => void): () => void {
    if (!isBrowser()) return () => {};
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === STORAGE_KEYS.SAVED) callback();
    };
    window.addEventListener(EVENT_NAME, callback);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(EVENT_NAME, callback);
      window.removeEventListener("storage", onStorage);
    };
  },
};
