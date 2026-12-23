"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export interface AdminCity {
  _id: string;
  name: string;
  slug: string;
  state?: string;
  country?: string;
  description?: string;
  shortDescription?: string;
  status: "draft" | "published" | "archived";
  publicPath?: string;
}

interface LocationOption {
  _id: string;
  locality?: string;
  name: string;
  slug?: string;
  projectCount: number;
  startingPrice?: string;
}

interface DeveloperOption {
  _id: string;
  name: string;
  slug: string;
  logo?: string;
  projectCount: number;
}

interface SearchFilterOptions {
  statuses: string[];
  propertyTypes: string[];
  budgets: string[];
  unitConfigs: string[];
  categories: string[];
  developers: string[];
  locations: string[];
}

export interface PageConfigData {
  city?: AdminCity;
  exists: boolean;
  config: {
    locations: Array<{ locality?: string; name: string; slug?: string; enabled: boolean; available?: boolean; projectCount?: number }>;
    statuses: Array<{ key: string; label?: string; enabled: boolean; projectCount?: number }>;
    propertyTypes: Array<{ key: string; label?: string; enabled: boolean; projectCount?: number }>;
    priceRanges: Array<{ label: string; min: number; max: number | null; enabled: boolean }>;
    featuredDevelopers: Array<{
      developer: string;
      name?: string;
      logo?: string;
      enabled: boolean;
      available?: boolean;
      projectCount?: number;
    }>;
    topSearches: Array<{
      label: string;
      filters: Record<string, string | number | undefined>;
      enabled: boolean;
    }>;
  };
  options: {
    locations: LocationOption[];
    statuses: Array<{ key: string; label: string; projectCount: number; minPrice?: string }>;
    propertyTypes: Array<{ key: string; label: string; projectCount: number; minPrice?: string }>;
    developers: DeveloperOption[];
    searchFilters: SearchFilterOptions;
  };
  warnings: string[];
}

interface Props {
  city: AdminCity;
  initialData: PageConfigData | null;
}

interface LocationRow {
  locality: string;
  name: string;
  slug: string;
  enabled: boolean;
  available: boolean;
  projectCount: number;
}

interface StatusRow {
  key: string;
  label: string;
  enabled: boolean;
  projectCount: number;
}

interface TypeRow {
  key: string;
  label: string;
  enabled: boolean;
  projectCount: number;
}

interface PriceRow {
  label: string;
  minCr: string;
  maxCr: string;
  enabled: boolean;
}

interface DeveloperRow {
  developer: string;
  name: string;
  logo: string;
  enabled: boolean;
  available: boolean;
  projectCount: number;
}

interface SearchRow {
  label: string;
  filters: Record<string, string>;
  enabled: boolean;
}

const TABS = [
  { id: "content", label: "1. City Content" },
  { id: "locations", label: "2. Locations" },
  { id: "status", label: "3. Status" },
  { id: "type", label: "4. Property Types" },
  { id: "price", label: "5. Price Ranges" },
  { id: "developers", label: "6. Featured Developers" },
  { id: "searches", label: "7. Top Searches" },
  { id: "preview", label: "8. Preview / Publish" },
] as const;

type TabId = (typeof TABS)[number]["id"];

const toCr = (value: number) => String(Number((value / 10000000).toFixed(4)));
const fromCr = (value: string) => Math.round(Number(value) * 10000000);

function mergeToggleRows<T extends { key: string; label: string; enabled: boolean; projectCount: number }>(
  saved: Array<{ key: string; label?: string; enabled: boolean; projectCount?: number }> | undefined,
  all: Array<{ key: string; label: string; projectCount: number }>
): T[] {
  const savedList = Array.isArray(saved) ? saved : [];
  const savedKeys = new Set(savedList.map((row) => row.key));
  const rows = savedList.map((row) => {
    const option = all.find((item) => item.key === row.key);
    return {
      key: row.key,
      label: row.label || option?.label || row.key,
      enabled: row.enabled !== false,
      projectCount: row.projectCount ?? option?.projectCount ?? 0,
    } as T;
  });
  all.forEach((option) => {
    if (!savedKeys.has(option.key)) {
      rows.push({
        key: option.key,
        label: option.label,
        enabled: false,
        projectCount: option.projectCount,
      } as T);
    }
  });
  return rows;
}

function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function CityPageManager({ city, initialData }: Props) {
  const router = useRouter();
  const cityId = city._id || city.slug;
  const data = initialData;

  const [activeTab, setActiveTab] = useState<TabId>("content");
  const [warnings, setWarnings] = useState<string[]>(data?.warnings || []);
  const [savingConfig, setSavingConfig] = useState(false);
  const [savingContent, setSavingContent] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // City content
  const [shortDescription, setShortDescription] = useState(
    city.shortDescription ?? data?.city?.shortDescription ?? ""
  );
  const [description, setDescription] = useState(city.description ?? data?.city?.description ?? "");
  const [cityStatus, setCityStatus] = useState<"draft" | "published" | "archived">(
    city.status || "published"
  );

  // Configuration rows
  const [locations, setLocations] = useState<LocationRow[]>(() => {
    const options = data?.options.locations || [];
    const saved = data?.config.locations || [];
    if (saved.length === 0) {
      return options.map((item) => ({
        locality: String(item._id || item.locality),
        name: item.name,
        slug: item.slug || item.name.toLowerCase().replace(/\s+/g, '-'),
        enabled: true,
        available: true,
        projectCount: item.projectCount,
      }));
    }
    return saved.map((row) => {
      const rowId = String(row.locality || '');
      const option = options.find((item) => String(item._id || item.locality) === rowId || item.name.toLowerCase() === row.name.toLowerCase());
      return {
        locality: rowId || String(option?._id || option?.locality || row.name),
        name: option?.name || row.name,
        slug: option?.slug || row.slug || (row.name || '').toLowerCase().replace(/\s+/g, '-'),
        enabled: row.enabled !== false,
        available: Boolean(option) && row.available !== false,
        projectCount: option?.projectCount ?? row.projectCount ?? 0,
      };
    });
  });

  const [statuses, setStatuses] = useState<StatusRow[]>(() =>
    mergeToggleRows<StatusRow>(data?.config.statuses, data?.options.statuses || [])
  );
  const [propertyTypes, setPropertyTypes] = useState<TypeRow[]>(() =>
    mergeToggleRows<TypeRow>(data?.config.propertyTypes, data?.options.propertyTypes || [])
  );
  const [priceRanges, setPriceRanges] = useState<PriceRow[]>(() => {
    const saved = data?.config.priceRanges || [];
    if (saved.length === 0) {
      return [
        { label: "Under 1 Cr", minCr: "0", maxCr: "1", enabled: true },
        { label: "1 – 2 Cr", minCr: "1", maxCr: "2", enabled: true },
        { label: "2 – 3 Cr", minCr: "2", maxCr: "3", enabled: true },
        { label: "3 – 5 Cr", minCr: "3", maxCr: "5", enabled: true },
        { label: "5 Cr +", minCr: "5", maxCr: "", enabled: true },
      ];
    }
    return saved.map((row) => ({
      label: row.label,
      minCr: toCr(row.min),
      maxCr: row.max === null || row.max === undefined ? "" : toCr(row.max),
      enabled: row.enabled !== false,
    }));
  });
  const [developers, setDevelopers] = useState<DeveloperRow[]>(() => {
    const saved = data?.config.featuredDevelopers || [];
    const options = data?.options.developers || [];
    return saved.map((row) => {
      const option = options.find((item) => item._id === row.developer);
      return {
        developer: row.developer,
        name: option?.name || row.name || "Unknown developer",
        logo: option?.logo || row.logo || "",
        enabled: row.enabled !== false,
        available: Boolean(option) && row.available !== false,
        projectCount: option?.projectCount ?? row.projectCount ?? 0,
      };
    });
  });
  const [topSearches, setTopSearches] = useState<SearchRow[]>(() => {
    const saved = data?.config.topSearches || [];
    return saved.map((row) => {
      const filters: Record<string, string> = {};
      Object.entries(row.filters || {}).forEach(([key, value]) => {
        if (key === "city" || value === undefined || value === null) return;
        const text = String(value).trim();
        if (text) filters[key] = text;
      });
      return { label: row.label, filters, enabled: row.enabled !== false };
    });
  });

  // Local search fields for add pickers
  const [locationSearch, setLocationSearch] = useState("");
  const [developerSearch, setDeveloperSearch] = useState("");

  const locationOptions = useMemo(() => data?.options.locations || [], [data]);
  const developerOptions = useMemo(() => data?.options.developers || [], [data]);
  const searchOptions: SearchFilterOptions = useMemo(
    () =>
      data?.options.searchFilters || {
        statuses: [],
        propertyTypes: [],
        budgets: [],
        unitConfigs: [],
        categories: [],
        developers: [],
        locations: [],
      },
    [data]
  );

  const availableLocations = useMemo(() => {
    const selected = new Set(locations.map((row) => String(row.locality)));
    return locationOptions.filter(
      (option) =>
        !selected.has(String(option._id || option.locality)) &&
        option.name.toLowerCase().includes(locationSearch.trim().toLowerCase())
    );
  }, [locationOptions, locations, locationSearch]);

  const availableDevelopers = useMemo(() => {
    const selected = new Set(developers.map((row) => row.developer));
    return developerOptions.filter(
      (option) =>
        !selected.has(option._id) &&
        option.name.toLowerCase().includes(developerSearch.trim().toLowerCase())
    );
  }, [developerOptions, developers, developerSearch]);

  function clearMessages() {
    setErrorMsg(null);
    setSuccessMsg(null);
  }

  async function refreshConfigResponse(responseData: PageConfigData | undefined) {
    if (!responseData) return;
    setWarnings(responseData.warnings || []);
    if (responseData.config.locations) {
      const options = responseData.options.locations || [];
      setLocations(
        responseData.config.locations.map((row) => {
          const rowId = String(row.locality || '');
          const option = options.find((item) => String(item._id || item.locality) === rowId || item.name.toLowerCase() === row.name.toLowerCase());
          return {
            locality: rowId || String(option?._id || option?.locality || row.name),
            name: option?.name || row.name,
            slug: option?.slug || row.slug || (row.name || '').toLowerCase().replace(/\s+/g, '-'),
            enabled: row.enabled !== false,
            available: Boolean(option) && row.available !== false,
            projectCount: option?.projectCount ?? row.projectCount ?? 0,
          };
        })
      );
    }
    if (responseData.config.priceRanges) {
      setPriceRanges(
        responseData.config.priceRanges.map((row) => ({
          label: row.label,
          minCr: toCr(row.min),
          maxCr: row.max === null || row.max === undefined ? "" : toCr(row.max),
          enabled: row.enabled !== false,
        }))
      );
    }
  }

  async function handleSaveConfig() {
    clearMessages();

    // Basic client-side price check before sending
    for (const range of priceRanges) {
      if (!range.label.trim()) {
        setErrorMsg("Every price range needs a display label.");
        setActiveTab("price");
        return;
      }
      const min = Number(range.minCr);
      if (range.minCr.trim() === "" || !Number.isFinite(min) || min < 0) {
        setErrorMsg(`Price range "${range.label}": enter a valid minimum price in Cr.`);
        setActiveTab("price");
        return;
      }
      if (range.maxCr.trim() !== "") {
        const max = Number(range.maxCr);
        if (!Number.isFinite(max) || max <= min) {
          setErrorMsg(`Price range "${range.label}": maximum must be greater than minimum.`);
          setActiveTab("price");
          return;
        }
      }
    }

    setSavingConfig(true);
    try {
      const payload = {
        locations: locations.map((row) => ({ locality: row.locality, enabled: row.enabled })),
        statuses: statuses.map((row) => ({ key: row.key, enabled: row.enabled })),
        propertyTypes: propertyTypes.map((row) => ({ key: row.key, enabled: row.enabled })),
        priceRanges: priceRanges.map((row) => ({
          label: row.label.trim(),
          min: fromCr(row.minCr),
          max: row.maxCr.trim() === "" ? null : fromCr(row.maxCr),
          enabled: row.enabled,
        })),
        featuredDevelopers: developers.map((row) => ({
          developer: row.developer,
          enabled: row.enabled,
        })),
        topSearches: topSearches.map((row) => ({
          label: row.label.trim(),
          filters: { ...row.filters },
          enabled: row.enabled,
        })),
      };

      const res = await fetch(`/api/admin/cities/${cityId}/page-config`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to save City Page configuration");
      }
      await refreshConfigResponse(json.data);
      setSuccessMsg("City Page configuration saved successfully.");
      router.refresh();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save configuration");
    } finally {
      setSavingConfig(false);
    }
  }

  async function handleSaveContent() {
    clearMessages();
    setSavingContent(true);
    try {
      const res = await fetch(`/api/admin/cities/${cityId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: description.trim(),
          shortDescription: shortDescription.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to save city content");
      }
      setSuccessMsg("City content saved. The public City Page now uses this content.");
      router.refresh();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save city content");
    } finally {
      setSavingContent(false);
    }
  }

  async function handleStatusUpdate() {
    clearMessages();
    setUpdatingStatus(true);
    try {
      const res = await fetch(`/api/admin/cities/${cityId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: cityStatus }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to update city status");
      }
      setSuccessMsg(`City status updated to ${cityStatus}.`);
      router.refresh();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to update city status");
    } finally {
      setUpdatingStatus(false);
    }
  }

  function addLocation(option: LocationOption) {
    setLocations((prev) => [
      ...prev,
      {
        locality: String(option._id || option.locality),
        name: option.name,
        slug: option.slug || option.name.toLowerCase().replace(/\s+/g, '-'),
        enabled: true,
        available: true,
        projectCount: option.projectCount || 0,
      },
    ]);
  }

  function addDeveloper(option: DeveloperOption) {
    setDevelopers((prev) => [
      ...prev,
      {
        developer: option._id,
        name: option.name,
        logo: option.logo || "",
        enabled: true,
        available: true,
        projectCount: option.projectCount || 0,
      },
    ]);
  }

  function updateSearchFilter(index: number, key: string, value: string) {
    setTopSearches((prev) =>
      prev.map((row, i) => {
        if (i !== index) return row;
        const nextFilters = { ...row.filters };
        if (value) nextFilters[key] = value;
        else delete nextFilters[key];
        return { ...row, filters: nextFilters };
      })
    );
  }

  if (!data) {
    return (
      <div className="bg-white dark:bg-zinc-900 p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-sm text-rose-600">
        City Page configuration could not be loaded. Go back to{" "}
        <Link href="/admin/cities" className="underline font-semibold">
          Cities
        </Link>
        .
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/admin/cities"
              className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
            >
              ← Back to Cities
            </Link>
            <span className="text-zinc-300 dark:text-zinc-700">/</span>
            <Link
              href={`/admin/cities/${cityId}`}
              className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
            >
              {city.name}
            </Link>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white mt-1">
            Manage City Page — {city.name}
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Admin controls what is shown. Project counts, prices and developer statistics are calculated automatically.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/cities/${city.slug}`}
            target="_blank"
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-zinc-700 dark:text-zinc-300 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 transition-colors"
          >
            ↗ Preview Public Page
          </Link>
          <button
            type="button"
            onClick={handleSaveConfig}
            disabled={savingConfig}
            className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 transition-colors shadow-sm"
          >
            {savingConfig ? "Saving..." : "Save Configuration"}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-sm text-rose-700 dark:text-rose-300 flex items-center justify-between">
          <span>⚠️ {errorMsg}</span>
          <button type="button" onClick={() => setErrorMsg(null)} className="text-xs font-bold">
            ✕
          </button>
        </div>
      )}
      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 text-sm text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
          <span>✅ {successMsg}</span>
          <button type="button" onClick={() => setSuccessMsg(null)} className="text-xs font-bold">
            ✕
          </button>
        </div>
      )}
      {warnings.length > 0 && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-xs text-amber-800 dark:text-amber-300 space-y-1">
          <p className="font-bold">Saved configuration needs attention:</p>
          {warnings.map((warning, i) => (
            <p key={i}>• {warning}</p>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-zinc-200 dark:border-zinc-800 gap-2 overflow-x-auto text-xs font-bold">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`pb-3 px-3 transition-colors border-b-2 whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? "border-emerald-500 text-emerald-600 dark:text-emerald-400"
                : "border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 1. City Content */}
      {activeTab === "content" && (
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider">City Content</h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Uses the existing City description field. Starting price, project count and developer count stay automatic.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSaveContent}
              disabled={savingContent}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50"
            >
              {savingContent ? "Saving..." : "Save City Content"}
            </button>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
              Short Description
            </label>
            <textarea
              rows={2}
              maxLength={250}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="Brief summary shown on city cards and search results..."
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-emerald-500"
            />
            <p className="text-[11px] text-zinc-400">{shortDescription.length}/250 characters</p>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
              City Page Description
            </label>
            <textarea
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the city for the public City Page. Leave empty to use the automatic description."
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-emerald-500"
            />
            <p className="text-[11px] text-zinc-400">
              Leave empty to let the backend build a truthful description from live project data.
            </p>
          </div>
        </div>
      )}

      {/* 2. Locations */}
      {activeTab === "locations" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-4">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider">Selected Locations</h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Select Locality records, reorder them and control public City Page visibility. Counts use projects directly assigned to each locality.
              </p>
            </div>
            {locations.length === 0 ? (
              <p className="text-xs text-zinc-500 py-6 text-center">No locations selected yet. Add from the right.</p>
            ) : (
              <div className="space-y-2">
                {locations.map((row, index) => (
                  <div
                    key={row.locality || row.name}
                    className={`flex items-center justify-between gap-3 p-3 rounded-xl border ${
                      row.available
                        ? "border-zinc-200 dark:border-zinc-800"
                        : "border-amber-300 bg-amber-50/50 dark:bg-amber-950/20"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm truncate">{row.name}</span>
                        {!row.available && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                            Unavailable
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-zinc-500">
                        {row.projectCount} project{row.projectCount === 1 ? "" : "s"}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <label className="flex items-center gap-1 text-[11px] text-zinc-600 dark:text-zinc-400">
                        <input
                          type="checkbox"
                          checked={row.enabled}
                          onChange={(e) =>
                            setLocations((prev) =>
                              prev.map((item, i) =>
                                i === index ? { ...item, enabled: e.target.checked } : item
                              )
                            )
                          }
                        />
                        Visible
                      </label>
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => setLocations((prev) => moveItem(prev, index, -1))}
                        className="px-2 py-1 rounded-lg text-xs bg-zinc-100 dark:bg-zinc-800 disabled:opacity-30"
                        title="Move up"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={index === locations.length - 1}
                        onClick={() => setLocations((prev) => moveItem(prev, index, 1))}
                        className="px-2 py-1 rounded-lg text-xs bg-zinc-100 dark:bg-zinc-800 disabled:opacity-30"
                        title="Move down"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Remove "${row.name}" from this city's City Page?`)) {
                            setLocations((prev) => prev.filter((_, i) => i !== index));
                          }
                        }}
                        className="px-2 py-1 rounded-lg text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-4">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider">Available Localities</h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Active Locality records configured for {city.name}. Manage them in Localities Management.
              </p>
            </div>
            <input
              type="text"
              value={locationSearch}
              onChange={(e) => setLocationSearch(e.target.value)}
              placeholder="Search locations..."
              className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm"
            />
            {availableLocations.length === 0 ? (
              <p className="text-xs text-zinc-500 py-6 text-center">No more available locations.</p>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {availableLocations.map((option) => (
                  <div
                    key={String(option._id || option.locality)}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800"
                  >
                    <div>
                      <div className="font-semibold text-sm">{option.name}</div>
                      <div className="text-[11px] text-zinc-500">
                        {option.slug || ""} · {option.projectCount} project{option.projectCount === 1 ? "" : "s"}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => addLocation(option)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 shrink-0"
                    >
                      + Add
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. Status */}
      {activeTab === "status" && (
        <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-4">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider">Projects By Status</h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Only supported Home Hero / Search Page statuses are allowed. Counts come from Project.launchStatus.
            </p>
          </div>
          <div className="space-y-2">
            {statuses.map((row, index) => (
              <div
                key={row.key}
                className="flex items-center justify-between gap-3 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800"
              >
                <div>
                  <div className="font-semibold text-sm">{row.label}</div>
                  <div className="text-[11px] text-zinc-500">
                    {row.projectCount} project{row.projectCount === 1 ? "" : "s"}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <label className="flex items-center gap-1 text-[11px] text-zinc-600 dark:text-zinc-400">
                    <input
                      type="checkbox"
                      checked={row.enabled}
                      onChange={(e) =>
                        setStatuses((prev) =>
                          prev.map((item, i) =>
                            i === index ? { ...item, enabled: e.target.checked } : item
                          )
                        )
                      }
                    />
                    Visible
                  </label>
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => setStatuses((prev) => moveItem(prev, index, -1))}
                    className="px-2 py-1 rounded-lg text-xs bg-zinc-100 dark:bg-zinc-800 disabled:opacity-30"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    disabled={index === statuses.length - 1}
                    onClick={() => setStatuses((prev) => moveItem(prev, index, 1))}
                    className="px-2 py-1 rounded-lg text-xs bg-zinc-100 dark:bg-zinc-800 disabled:opacity-30"
                  >
                    ↓
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Property Types */}
      {activeTab === "type" && (
        <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-4">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider">Projects By Type</h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Supported property types from the existing Search Page filters.
            </p>
          </div>
          <div className="space-y-2">
            {propertyTypes.map((row, index) => (
              <div
                key={row.key}
                className="flex items-center justify-between gap-3 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800"
              >
                <div>
                  <div className="font-semibold text-sm">{row.label}</div>
                  <div className="text-[11px] text-zinc-500">
                    {row.projectCount} project{row.projectCount === 1 ? "" : "s"}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <label className="flex items-center gap-1 text-[11px] text-zinc-600 dark:text-zinc-400">
                    <input
                      type="checkbox"
                      checked={row.enabled}
                      onChange={(e) =>
                        setPropertyTypes((prev) =>
                          prev.map((item, i) =>
                            i === index ? { ...item, enabled: e.target.checked } : item
                          )
                        )
                      }
                    />
                    Visible
                  </label>
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => setPropertyTypes((prev) => moveItem(prev, index, -1))}
                    className="px-2 py-1 rounded-lg text-xs bg-zinc-100 dark:bg-zinc-800 disabled:opacity-30"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    disabled={index === propertyTypes.length - 1}
                    onClick={() => setPropertyTypes((prev) => moveItem(prev, index, 1))}
                    className="px-2 py-1 rounded-lg text-xs bg-zinc-100 dark:bg-zinc-800 disabled:opacity-30"
                  >
                    ↓
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. Price Ranges */}
      {activeTab === "price" && (
        <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider">Projects By Price Range</h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Enter prices in Cr. Lower bound is inclusive, upper bound is exclusive. Leave maximum empty for an open-ended range.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setPriceRanges((prev) => [
                  ...prev,
                  { label: "New Range", minCr: "", maxCr: "", enabled: true },
                ])
              }
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 shrink-0"
            >
              + Add Price Range
            </button>
          </div>

          {priceRanges.length === 0 ? (
            <p className="text-xs text-zinc-500 py-6 text-center">No price ranges configured.</p>
          ) : (
            <div className="space-y-3">
              {priceRanges.map((row, index) => (
                <div
                  key={index}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end p-3 rounded-xl border border-zinc-200 dark:border-zinc-800"
                >
                  <div className="md:col-span-4">
                    <label className="text-[11px] font-bold uppercase text-zinc-500">Display Label</label>
                    <input
                      type="text"
                      value={row.label}
                      onChange={(e) =>
                        setPriceRanges((prev) =>
                          prev.map((item, i) => (i === index ? { ...item, label: e.target.value } : item))
                        )
                      }
                      className="w-full mt-1 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-[11px] font-bold uppercase text-zinc-500">Min (Cr)</label>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={row.minCr}
                      onChange={(e) =>
                        setPriceRanges((prev) =>
                          prev.map((item, i) => (i === index ? { ...item, minCr: e.target.value } : item))
                        )
                      }
                      className="w-full mt-1 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-[11px] font-bold uppercase text-zinc-500">Max (Cr)</label>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={row.maxCr}
                      placeholder="No limit"
                      onChange={(e) =>
                        setPriceRanges((prev) =>
                          prev.map((item, i) => (i === index ? { ...item, maxCr: e.target.value } : item))
                        )
                      }
                      className="w-full mt-1 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm"
                    />
                  </div>
                  <div className="md:col-span-2 flex items-center h-10">
                    <label className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                      <input
                        type="checkbox"
                        checked={row.enabled}
                        onChange={(e) =>
                          setPriceRanges((prev) =>
                            prev.map((item, i) =>
                              i === index ? { ...item, enabled: e.target.checked } : item
                            )
                          )
                        }
                      />
                      Visible
                    </label>
                  </div>
                  <div className="md:col-span-2 flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => setPriceRanges((prev) => moveItem(prev, index, -1))}
                      className="px-2 py-1.5 rounded-lg text-xs bg-zinc-100 dark:bg-zinc-800 disabled:opacity-30"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={index === priceRanges.length - 1}
                      onClick={() => setPriceRanges((prev) => moveItem(prev, index, 1))}
                      className="px-2 py-1.5 rounded-lg text-xs bg-zinc-100 dark:bg-zinc-800 disabled:opacity-30"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Remove price range "${row.label || "Unnamed"}"?`)) {
                          setPriceRanges((prev) => prev.filter((_, i) => i !== index));
                        }
                      }}
                      className="px-2 py-1.5 rounded-lg text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 6. Featured Developers */}
      {activeTab === "developers" && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 text-xs text-emerald-800 dark:text-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span>
This list controls the Featured Developers shown on this city's City Details page only. Use the buttons below to add, remove, show or hide and reorder developers for {city.name}. The homepage Top Developers section and tab are managed separately in Developer Management.
            </span>
            <Link
              href="/admin/developers"
              className="shrink-0 px-3.5 py-2 rounded-lg font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors"
            >
              Open Developer Management
            </Link>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-4">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider">Featured Developers</h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Existing Developer records linked to projects in {city.name}. Logos come from Developer records.
              </p>
            </div>
            {developers.length === 0 ? (
              <p className="text-xs text-zinc-500 py-6 text-center">No developers selected yet. Add from the right.</p>
            ) : (
              <div className="space-y-2">
                {developers.map((row, index) => (
                  <div
                    key={row.developer}
                    className={`flex items-center justify-between gap-3 p-3 rounded-xl border ${
                      row.available
                        ? "border-zinc-200 dark:border-zinc-800"
                        : "border-amber-300 bg-amber-50/50 dark:bg-amber-950/20"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm truncate">{row.name}</span>
                        {!row.available && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                            Unavailable
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-zinc-500">
                        {row.projectCount} project{row.projectCount === 1 ? "" : "s"} in {city.name}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <label className="flex items-center gap-1 text-[11px] text-zinc-600 dark:text-zinc-400">
                        <input
                          type="checkbox"
                          checked={row.enabled}
                          onChange={(e) =>
                            setDevelopers((prev) =>
                              prev.map((item, i) =>
                                i === index ? { ...item, enabled: e.target.checked } : item
                              )
                            )
                          }
                        />
                        Visible
                      </label>
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => setDevelopers((prev) => moveItem(prev, index, -1))}
                        className="px-2 py-1 rounded-lg text-xs bg-zinc-100 dark:bg-zinc-800 disabled:opacity-30"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={index === developers.length - 1}
                        onClick={() => setDevelopers((prev) => moveItem(prev, index, 1))}
                        className="px-2 py-1 rounded-lg text-xs bg-zinc-100 dark:bg-zinc-800 disabled:opacity-30"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Remove "${row.name}" from Featured Developers?`)) {
                            setDevelopers((prev) => prev.filter((_, i) => i !== index));
                          }
                        }}
                        className="px-2 py-1 rounded-lg text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-4">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider">Available Developers</h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Developers with published projects in {city.name}.
              </p>
            </div>
            <input
              type="text"
              value={developerSearch}
              onChange={(e) => setDeveloperSearch(e.target.value)}
              placeholder="Search developers..."
              className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm"
            />
            {availableDevelopers.length === 0 ? (
              <p className="text-xs text-zinc-500 py-6 text-center">No more available developers.</p>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {availableDevelopers.map((option) => (
                  <div
                    key={option._id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800"
                  >
                    <div>
                      <div className="font-semibold text-sm">{option.name}</div>
                      <div className="text-[11px] text-zinc-500">
                        {option.projectCount} project{option.projectCount === 1 ? "" : "s"}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => addDeveloper(option)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 shrink-0"
                    >
                      + Add
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          </div>
        </div>
      )}

      {/* 7. Top Searches */}
      {activeTab === "searches" && (
        <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider">Top Property Searches</h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Each item opens the existing Search Page with validated filters for {city.name}.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setTopSearches((prev) => [
                  ...prev,
                  { label: `New Search in ${city.name}`, filters: {}, enabled: true },
                ])
              }
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 shrink-0"
            >
              + Add Search
            </button>
          </div>

          {topSearches.length === 0 ? (
            <p className="text-xs text-zinc-500 py-6 text-center">
              No top searches configured. The section will be hidden on the public page.
            </p>
          ) : (
            <div className="space-y-3">
              {topSearches.map((row, index) => (
                <div
                  key={index}
                  className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                    <div className="flex-1">
                      <label className="text-[11px] font-bold uppercase text-zinc-500">Display Title</label>
                      <input
                        type="text"
                        value={row.label}
                        onChange={(e) =>
                          setTopSearches((prev) =>
                            prev.map((item, i) =>
                              i === index ? { ...item, label: e.target.value } : item
                            )
                          )
                        }
                        className="w-full mt-1 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm"
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <label className="flex items-center gap-1 text-xs text-zinc-600 dark:text-zinc-400 mr-1">
                        <input
                          type="checkbox"
                          checked={row.enabled}
                          onChange={(e) =>
                            setTopSearches((prev) =>
                              prev.map((item, i) =>
                                i === index ? { ...item, enabled: e.target.checked } : item
                              )
                            )
                          }
                        />
                        Visible
                      </label>
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => setTopSearches((prev) => moveItem(prev, index, -1))}
                        className="px-2 py-1.5 rounded-lg text-xs bg-zinc-100 dark:bg-zinc-800 disabled:opacity-30"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={index === topSearches.length - 1}
                        onClick={() => setTopSearches((prev) => moveItem(prev, index, 1))}
                        className="px-2 py-1.5 rounded-lg text-xs bg-zinc-100 dark:bg-zinc-800 disabled:opacity-30"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Remove search "${row.label || "Unnamed"}"?`)) {
                            setTopSearches((prev) => prev.filter((_, i) => i !== index));
                          }
                        }}
                        className="px-2 py-1.5 rounded-lg text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                    <label className="text-[11px] font-bold uppercase text-zinc-500">
                      Locality
                      <select
                        value={row.filters.locality || ""}
                        onChange={(e) => updateSearchFilter(index, "locality", e.target.value)}
                        className="w-full mt-1 px-2.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-normal"
                      >
                        <option value="">Any locality</option>
                        {searchOptions.locations.map((value) => (
                          <option key={value} value={value}>
                            {value}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="text-[11px] font-bold uppercase text-zinc-500">
                      Status
                      <select
                        value={row.filters.status || ""}
                        onChange={(e) => updateSearchFilter(index, "status", e.target.value)}
                        className="w-full mt-1 px-2.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-normal"
                      >
                        <option value="">Any status</option>
                        {searchOptions.statuses.map((value) => (
                          <option key={value} value={value}>
                            {value}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="text-[11px] font-bold uppercase text-zinc-500">
                      Property Type
                      <select
                        value={row.filters.propertyType || ""}
                        onChange={(e) => updateSearchFilter(index, "propertyType", e.target.value)}
                        className="w-full mt-1 px-2.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-normal"
                      >
                        <option value="">Any type</option>
                        {searchOptions.propertyTypes.map((value) => (
                          <option key={value} value={value}>
                            {value}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="text-[11px] font-bold uppercase text-zinc-500">
                      Budget
                      <select
                        value={row.filters.budget || ""}
                        onChange={(e) => updateSearchFilter(index, "budget", e.target.value)}
                        className="w-full mt-1 px-2.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-normal"
                      >
                        <option value="">Any budget</option>
                        {searchOptions.budgets.map((value) => (
                          <option key={value} value={value}>
                            {value}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="text-[11px] font-bold uppercase text-zinc-500">
                      Developer
                      <select
                        value={row.filters.developer || ""}
                        onChange={(e) => updateSearchFilter(index, "developer", e.target.value)}
                        className="w-full mt-1 px-2.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-normal"
                      >
                        <option value="">Any developer</option>
                        {searchOptions.developers.map((value) => (
                          <option key={value} value={value}>
                            {value}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="text-[11px] font-bold uppercase text-zinc-500">
                      Configuration
                      <select
                        value={row.filters.unitConfig || ""}
                        onChange={(e) => updateSearchFilter(index, "unitConfig", e.target.value)}
                        className="w-full mt-1 px-2.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-normal"
                      >
                        <option value="">Any configuration</option>
                        {searchOptions.unitConfigs.map((value) => (
                          <option key={value} value={value}>
                            {value}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="text-[11px] font-bold uppercase text-zinc-500">
                      Category
                      <select
                        value={row.filters.category || ""}
                        onChange={(e) => updateSearchFilter(index, "category", e.target.value)}
                        className="w-full mt-1 px-2.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-normal"
                      >
                        <option value="">Any category</option>
                        {searchOptions.categories.map((value) => (
                          <option key={value} value={value}>
                            {value}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 8. Preview / Publish */}
      {activeTab === "preview" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-4">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider">Preview Public City Page</h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Save the configuration first, then open the public page to review the result.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/cities/${city.slug}`}
                target="_blank"
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700"
              >
                ↗ Open /cities/{city.slug}
              </Link>
              <button
                type="button"
                onClick={handleSaveConfig}
                disabled={savingConfig}
                className="px-4 py-2 rounded-xl text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 disabled:opacity-50"
              >
                {savingConfig ? "Saving..." : "Save Configuration"}
              </button>
            </div>
            {cityStatus !== "published" && (
              <p className="text-xs text-amber-700 dark:text-amber-400">
                This city is currently {cityStatus}. Publish it to make the public City Page available.
              </p>
            )}
          </div>

          <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-4">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider">Publish City</h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Uses the existing City status setting. Draft and archived cities are not publicly visible.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={cityStatus}
                onChange={(e) =>
                  setCityStatus(e.target.value as "draft" | "published" | "archived")
                }
                className="px-3 py-2 rounded-xl text-xs font-semibold border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
              <button
                type="button"
                onClick={handleStatusUpdate}
                disabled={updatingStatus}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50"
              >
                {updatingStatus ? "Updating..." : "Update Status"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
