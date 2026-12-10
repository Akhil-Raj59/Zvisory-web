"use client";

import { MAX_COMPARE_PROPERTIES } from "@/services/comparePropertiesService";

const BOOKMARKS_KEY = "zvisory_bookmarked_properties";
const COMPARE_KEY = "zvisory_compare_projects";

export function getBookmarkedSlugs(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function isPropertyBookmarked(slug: string): boolean {
  return getBookmarkedSlugs().includes(slug);
}

export function togglePropertyBookmark(slug: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    const current = getBookmarkedSlugs();
    const exists = current.includes(slug);
    const updated = exists ? current.filter((s) => s !== slug) : [...current, slug];
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent("zvisory_bookmarks_updated", { detail: { slugs: updated } }));
    return !exists;
  } catch {
    return false;
  }
}

export function subscribeBookmarks(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("zvisory_bookmarks_updated", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("zvisory_bookmarks_updated", callback);
    window.removeEventListener("storage", callback);
  };
}

export function getComparedSlugs(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(COMPARE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function getComparedRaw(): string {
  if (typeof window === "undefined") return "[]";
  try {
    return localStorage.getItem(COMPARE_KEY) || "[]";
  } catch {
    return "[]";
  }
}

export function isPropertyCompared(slug: string): boolean {
  return getComparedSlugs().includes(slug);
}

export function togglePropertyCompare(slug: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    const current = getComparedSlugs();
    const exists = current.includes(slug);
    if (!exists && current.length >= MAX_COMPARE_PROPERTIES) return false;
    const updated = exists ? current.filter((s) => s !== slug) : [...current, slug];
    localStorage.setItem(COMPARE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent("zvisory_compare_updated", { detail: { slugs: updated } }));
    return !exists;
  } catch {
    return false;
  }
}

export function subscribeCompare(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("zvisory_compare_updated", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("zvisory_compare_updated", callback);
    window.removeEventListener("storage", callback);
  };
}
