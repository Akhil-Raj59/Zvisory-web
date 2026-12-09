import type { Project } from "@/models/project";

export const STORAGE_KEYS = {
  SAVED: "zvisory:saved:v1",
  COMPARE: "zvisory:compare:v1",
  CITY: "zvisory:city:v1",
} as const;

export interface ProjectSnapshot {
  id: string;
  slug: string;
  title: string;
  image: string;
  developer: string;
  locality: string;
  city: string;
  price: string;
  area: string;
  status: string;
  config: string;
  possession: string;
  amenities: string[];
  propertyType?: string;
  reraNumber?: string;
  totalUnits?: string;
  landArea?: string;
  elevation?: string;
}

export function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function safeGetRaw(key: string, fallback = ""): string {
  if (!isBrowser()) return fallback;
  try {
    return window.localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

export function safeReadJson<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function safeWriteJson<T>(key: string, value: T): boolean {
  if (!isBrowser()) return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function safeRemoveKey(key: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage access errors
  }
}

export function projectToSnapshot(project: Project): ProjectSnapshot {
  const unitList = Array.isArray(project.unitType)
    ? project.unitType.filter(Boolean)
    : project.unitType
      ? [String(project.unitType)]
      : [];
  const amenitiesList = Array.isArray(project.amenities?.items)
    ? project.amenities.items.map((item) => item.name).filter(Boolean)
    : [];

  return {
    id: String(project._id || project.id || project.slug),
    slug: project.slug,
    title: project.title || "-",
    image: project.image || project.cardBanner || project.bannerUrl || "",
    developer: project.developer || "-",
    locality:
      project.location ||
      (project.microMarket && project.city
        ? `${project.microMarket}, ${project.city}`
        : project.microMarket || project.city || "-"),
    city: project.city || "",
    price: project.startingPrice || "-",
    area: project.unitSizes || "-",
    status: project.status || "-",
    config: unitList.length > 0 ? unitList.join(", ") : "-",
    possession: project.possession || "-",
    amenities: amenitiesList,
    propertyType: project.propertyType || "-",
    reraNumber: project.reraNumber || "",
    totalUnits: project.totalUnits || "",
    landArea: project.landArea || "",
    elevation: project.elevation || "",
  };
}
