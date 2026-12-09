import { STORAGE_KEYS, isBrowser, safeGetRaw, safeReadJson, safeRemoveKey, safeWriteJson } from "@/lib/storage";
import type { City } from "@/models/city";

const EVENT_NAME = "zvisory:city:updated";

function emit(): void {
  if (!isBrowser()) return;
  window.dispatchEvent(new CustomEvent(EVENT_NAME));
}

export const citySelectionService = {
  getRaw(): string {
    return safeGetRaw(STORAGE_KEYS.CITY, "");
  },

  parseRaw(raw: string): string {
    if (!raw) return "";
    try {
      const parsed = JSON.parse(raw);
      return typeof parsed === "string" ? parsed : "";
    } catch {
      return "";
    }
  },

  get(): string {
    const val = safeReadJson<unknown>(STORAGE_KEYS.CITY, "");
    return typeof val === "string" ? val : "";
  },

  set(city: string): void {
    const trimmed = city.trim();
    if (!trimmed) {
      this.clear();
      return;
    }
    safeWriteJson(STORAGE_KEYS.CITY, trimmed);
    emit();
  },

  clear(): void {
    safeRemoveKey(STORAGE_KEYS.CITY);
    emit();
  },

  resolveValidCity(storedCity: string, cities: City[]): string {
    if (!cities || cities.length === 0) return "";
    if (storedCity) {
      const match = cities.find((c) => c.name.toLowerCase() === storedCity.toLowerCase());
      if (match) return match.name;
    }
    return cities[0]?.name || "";
  },

  subscribe(callback: () => void): () => void {
    if (!isBrowser()) return () => {};
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === STORAGE_KEYS.CITY) callback();
    };
    window.addEventListener(EVENT_NAME, callback);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(EVENT_NAME, callback);
      window.removeEventListener("storage", onStorage);
    };
  },
};
