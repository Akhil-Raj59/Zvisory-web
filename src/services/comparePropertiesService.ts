import {
  STORAGE_KEYS,
  isBrowser,
  safeGetRaw,
  safeReadJson,
  safeWriteJson,
  type ProjectSnapshot,
} from "@/lib/storage";

export const MAX_COMPARE_PROPERTIES = 2;

const EVENT_NAME = "zvisory:compare:updated";

function emit(): void {
  if (!isBrowser()) return;
  window.dispatchEvent(new CustomEvent(EVENT_NAME));
}

function normalizeList(raw: unknown): ProjectSnapshot[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is ProjectSnapshot => Boolean(item && typeof item === "object" && "slug" in item))
    .slice(0, MAX_COMPARE_PROPERTIES)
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

export const comparePropertiesService = {
  getRaw(): string {
    return safeGetRaw(STORAGE_KEYS.COMPARE, "[]");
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
    return normalizeList(safeReadJson<unknown>(STORAGE_KEYS.COMPARE, []));
  },

  has(idOrSlug: string): boolean {
    if (!idOrSlug) return false;
    return this.get().some((item) => matchesItem(item, idOrSlug));
  },

  add(snapshot: ProjectSnapshot): { added: boolean; reason?: "duplicate" | "limit"; items: ProjectSnapshot[] } {
    const current = this.get();
    if (current.some((item) => matchesItem(item, snapshot.slug))) {
      return { added: false, reason: "duplicate", items: current };
    }
    if (current.length >= MAX_COMPARE_PROPERTIES) {
      return { added: false, reason: "limit", items: current };
    }
    const next = [...current, snapshot];
    safeWriteJson(STORAGE_KEYS.COMPARE, next);
    emit();
    return { added: true, items: next };
  },

  remove(idOrSlug: string): ProjectSnapshot[] {
    const next = this.get().filter((item) => !matchesItem(item, idOrSlug));
    safeWriteJson(STORAGE_KEYS.COMPARE, next);
    emit();
    return next;
  },

  toggle(snapshot: ProjectSnapshot): { compared: boolean; limitReached?: boolean; items: ProjectSnapshot[] } {
    if (this.has(snapshot.slug) || this.has(snapshot.id)) {
      return { compared: false, items: this.remove(snapshot.slug) };
    }
    const res = this.add(snapshot);
    return { compared: res.added, limitReached: res.reason === "limit", items: res.items };
  },

  replaceAll(items: ProjectSnapshot[]): void {
    safeWriteJson(STORAGE_KEYS.COMPARE, normalizeList(items));
    emit();
  },

  clear(): void {
    safeWriteJson(STORAGE_KEYS.COMPARE, []);
    emit();
  },

  subscribe(callback: () => void): () => void {
    if (!isBrowser()) return () => {};
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === STORAGE_KEYS.COMPARE) callback();
    };
    window.addEventListener(EVENT_NAME, callback);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(EVENT_NAME, callback);
      window.removeEventListener("storage", onStorage);
    };
  },
};
