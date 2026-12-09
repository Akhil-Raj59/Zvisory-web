"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { projectToSnapshot, type ProjectSnapshot } from "@/lib/storage";
import type { Project } from "@/models/project";
import { savedPropertiesService } from "@/services/savedPropertiesService";
import { projectService } from "@/services/projectService";
import { useToast } from "@/components/common/ToastProvider";

const subscribe = (cb: () => void) => savedPropertiesService.subscribe(cb);
const getSnapshot = () => savedPropertiesService.getRaw();
const getServerSnapshot = () => "[]";

export function useSavedProperties() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const items = useMemo(() => savedPropertiesService.parseRaw(raw), [raw]);
  const [refreshing, setRefreshing] = useState(false);
  const { showToast } = useToast();

  const isSaved = useCallback(
    (idOrSlug: string) => {
      const target = idOrSlug.trim().toLowerCase();
      return items.some((p) => p.slug.toLowerCase() === target || p.id.toLowerCase() === target);
    },
    [items]
  );

  const toggleSaved = useCallback(
    (input: Project | ProjectSnapshot) => {
      const snapshot: ProjectSnapshot =
        "price" in input && "locality" in input
          ? (input as ProjectSnapshot)
          : projectToSnapshot(input as Project);
      const { saved } = savedPropertiesService.toggle(snapshot);
      showToast(
        saved ? `${snapshot.title} added to Saved Properties` : `${snapshot.title} removed from Saved Properties`,
        saved ? "success" : "info"
      );
      return saved;
    },
    [showToast]
  );

  const removeSaved = useCallback(
    (idOrSlug: string) => {
      const removed = items.find((p) => p.slug === idOrSlug || p.id === idOrSlug);
      savedPropertiesService.remove(idOrSlug);
      if (removed) {
        showToast(`${removed.title} removed from Saved Properties`, "info");
      }
    },
    [items, showToast]
  );

  const refreshSaved = useCallback(async () => {
    const current = savedPropertiesService.get();
    if (current.length === 0) return;
    setRefreshing(true);
    try {
      const refreshed = await Promise.all(
        current.map(async (item) => {
          const fresh = await projectService.getProjectBySlug(item.slug);
          if (!fresh || (fresh.statusVisibility && fresh.statusVisibility !== "published")) {
            return null;
          }
          return projectToSnapshot(fresh);
        })
      );
      const valid = refreshed.filter((item): item is ProjectSnapshot => item !== null);
      if (valid.length !== current.length) {
        showToast("Removed unavailable properties from your saved list", "info");
      }
      savedPropertiesService.replaceAll(valid);
    } finally {
      setRefreshing(false);
    }
  }, [showToast]);

  return {
    items,
    count: items.length,
    refreshing,
    isSaved,
    toggleSaved,
    removeSaved,
    refreshSaved,
    clearSaved: () => savedPropertiesService.clear(),
  };
}
