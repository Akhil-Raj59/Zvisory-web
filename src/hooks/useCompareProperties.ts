"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { projectToSnapshot, type ProjectSnapshot } from "@/lib/storage";
import type { Project } from "@/models/project";
import {
  comparePropertiesService,
  MAX_COMPARE_PROPERTIES,
} from "@/services/comparePropertiesService";
import { projectService } from "@/services/projectService";
import { useToast } from "@/components/common/ToastProvider";

const subscribe = (cb: () => void) => comparePropertiesService.subscribe(cb);
const getSnapshot = () => comparePropertiesService.getRaw();
const getServerSnapshot = () => "[]";

export function useCompareProperties() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const items = useMemo(() => comparePropertiesService.parseRaw(raw), [raw]);
  const [refreshing, setRefreshing] = useState(false);
  const { showToast } = useToast();

  const isCompared = useCallback(
    (idOrSlug: string) => {
      const target = idOrSlug.trim().toLowerCase();
      return items.some((p) => p.slug.toLowerCase() === target || p.id.toLowerCase() === target);
    },
    [items]
  );

  const toggleCompare = useCallback(
    (input: Project | ProjectSnapshot) => {
      const snapshot: ProjectSnapshot =
        "price" in input && "locality" in input
          ? (input as ProjectSnapshot)
          : projectToSnapshot(input as Project);
      const result = comparePropertiesService.toggle(snapshot);
      if (result.limitReached) {
        showToast(`You can compare up to ${MAX_COMPARE_PROPERTIES} properties at a time.`, "warning");
        return false;
      }
      showToast(
        result.compared ? `${snapshot.title} added to Compare` : `${snapshot.title} removed from Compare`,
        result.compared ? "success" : "info"
      );
      return result.compared;
    },
    [showToast]
  );

  const removeCompare = useCallback(
    (idOrSlug: string) => {
      const removed = items.find((p) => p.slug === idOrSlug || p.id === idOrSlug);
      comparePropertiesService.remove(idOrSlug);
      if (removed) {
        showToast(`${removed.title} removed from Compare`, "info");
      }
    },
    [items, showToast]
  );

  const refreshCompared = useCallback(async () => {
    const current = comparePropertiesService.get();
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
        showToast("Removed unavailable properties from compare", "info");
      }
      comparePropertiesService.replaceAll(valid);
    } finally {
      setRefreshing(false);
    }
  }, [showToast]);

  return {
    items,
    count: items.length,
    max: MAX_COMPARE_PROPERTIES,
    isMaxReached: items.length >= MAX_COMPARE_PROPERTIES,
    refreshing,
    isCompared,
    toggleCompare,
    removeCompare,
    refreshCompared,
    clearCompare: () => comparePropertiesService.clear(),
  };
}
