"use client";

import { useCallback, useEffect, useState } from "react";

interface CityOption {
  _id: string;
  name: string;
  slug: string;
  state?: string;
}

interface LocalityRow {
  _id: string;
  name: string;
  slug: string;
  cityId: string;
  cityName?: string;
  isFeatured: boolean;
  displayOrder: number;
  isActive: boolean;
  projectCount?: number;
}

const slugify = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");

const inputClass =
  "w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-emerald-500";
const labelClass = "block text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5";

export default function AdminLocalitiesPage() {
  const [cities, setCities] = useState<CityOption[]>([]);
  const [cityId, setCityId] = useState("");
  const [localities, setLocalities] = useState<LocalityRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [localityForm, setLocalityForm] = useState({
    _id: "",
    name: "",
    slug: "",
    isFeatured: false,
    displayOrder: 0,
    isActive: true,
    shortDescription: "",
  });
  const [slugTouched, setSlugTouched] = useState(false);

  const flash = (message: string) => {
    setSuccess(message);
    setError(null);
    setTimeout(() => setSuccess(null), 3500);
  };

  const loadCities = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/reference-data");
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Failed to load cities");
      const list: CityOption[] = (json.data?.registeredCities || []).map((c: any) => ({
        _id: String(c._id),
        name: c.name,
        slug: c.slug,
        state: c.state,
      }));
      setCities(list);
      setCityId((prev) => prev || (list[0]?._id ?? ""));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load cities");
    }
  }, []);

  const loadLocalities = useCallback(async (id: string) => {
    if (!id) {
      setLocalities([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/localities?city=${encodeURIComponent(id)}`);
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Failed to load localities");
      const rows: LocalityRow[] = (json.data || []).map((l: any) => ({
        _id: String(l._id),
        name: l.name,
        slug: l.slug,
        cityId: l.cityId ? String(l.cityId) : id,
        cityName: l.cityName,
        isFeatured: Boolean(l.isFeatured),
        displayOrder: Number(l.displayOrder) || 0,
        isActive: l.isActive !== false,
        projectCount: Number(l.projectCount) || 0,
      }));
      setLocalities(rows);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load localities");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCities();
  }, [loadCities]);

  useEffect(() => {
    if (!cityId) return;
    loadLocalities(cityId);
  }, [cityId, loadLocalities]);

  const resetLocalityForm = () => {
    setLocalityForm({
      _id: "",
      name: "",
      slug: "",
      isFeatured: false,
      displayOrder: 0,
      isActive: true,
      shortDescription: "",
    });
    setSlugTouched(false);
  };

  const saveLocality = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityId) {
      setError("Select a city first.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const payload = {
        name: localityForm.name.trim(),
        slug: localityForm.slug.trim().toLowerCase() || slugify(localityForm.name),
        cityId,
        isFeatured: localityForm.isFeatured,
        displayOrder: Number(localityForm.displayOrder) || 0,
        isActive: localityForm.isActive,
        shortDescription: localityForm.shortDescription.trim(),
      };
      const url = localityForm._id ? `/api/admin/localities/${localityForm._id}` : "/api/admin/localities";
      const res = await fetch(url, {
        method: localityForm._id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Failed to save locality");
      flash(localityForm._id ? "Locality updated." : "Locality created.");
      resetLocalityForm();
      await loadLocalities(cityId);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save locality");
    } finally {
      setBusy(false);
    }
  };

  const editLocality = (row: LocalityRow) => {
    setLocalityForm({
      _id: row._id,
      name: row.name,
      slug: row.slug,
      isFeatured: row.isFeatured,
      displayOrder: row.displayOrder,
      isActive: row.isActive,
      shortDescription: "",
    });
    setSlugTouched(true);
  };

  const toggleLocalityActive = async (row: LocalityRow) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/localities/${row._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !row.isActive }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Failed to update locality");
      flash(`Locality "${row.name}" ${!row.isActive ? "activated" : "deactivated"}.`);
      await loadLocalities(cityId);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update locality");
    } finally {
      setBusy(false);
    }
  };

  const deleteLocality = async (row: LocalityRow) => {
    if (!confirm(`Delete locality "${row.name}"? This only works when it has no projects.`)) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/localities/${row._id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Failed to delete locality");
      flash(`Locality "${row.name}" deleted.`);
      await loadLocalities(cityId);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete locality");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Localities</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Manage the City → Locality → Project hierarchy used by projects, homepage and city pages.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">City</label>
          <select
            value={cityId}
            onChange={(e) => {
              setCityId(e.target.value);
              resetLocalityForm();
            }}
            className={inputClass}
          >
            {cities.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {success && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-sm">
          {success}
        </div>
      )}
      {error && (
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={saveLocality}
          className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4 h-fit"
        >
          <h2 className="text-sm font-bold uppercase tracking-wider">
            {localityForm._id ? "Edit Locality" : "Add Locality"}
          </h2>

          <div>
            <label className={labelClass}>Name</label>
            <input
              type="text"
              value={localityForm.name}
              onChange={(e) => {
                const value = e.target.value;
                setLocalityForm((prev) => ({
                  ...prev,
                  name: value,
                  slug: slugTouched ? prev.slug : slugify(value),
                }));
              }}
              placeholder="e.g. Golf Course Road"
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Slug</label>
            <input
              type="text"
              value={localityForm.slug}
              onChange={(e) => {
                setSlugTouched(true);
                setLocalityForm((prev) => ({ ...prev, slug: e.target.value }));
              }}
              placeholder="golf-course-road"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Display Order</label>
              <input
                type="number"
                value={localityForm.displayOrder}
                onChange={(e) =>
                  setLocalityForm((prev) => ({ ...prev, displayOrder: Number(e.target.value) || 0 }))
                }
                className={inputClass}
              />
            </div>
            <div className="flex flex-col justify-center gap-2 pt-5">
              <label className="flex items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={localityForm.isActive}
                  onChange={(e) => setLocalityForm((prev) => ({ ...prev, isActive: e.target.checked }))}
                />
                Active
              </label>
              <label className="flex items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={localityForm.isFeatured}
                  onChange={(e) => setLocalityForm((prev) => ({ ...prev, isFeatured: e.target.checked }))}
                />
                Featured
              </label>
            </div>
          </div>

          <div>
            <label className={labelClass}>Short Description</label>
            <textarea
              value={localityForm.shortDescription}
              onChange={(e) =>
                setLocalityForm((prev) => ({ ...prev, shortDescription: e.target.value }))
              }
              rows={2}
              className={inputClass}
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-50"
            >
              {busy ? "Saving..." : localityForm._id ? "Update Locality" : "Create Locality"}
            </button>
            {localityForm._id && (
              <button
                type="button"
                onClick={resetLocalityForm}
                className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-semibold"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden">
          <div className="px-5 py-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider">
              Localities in {cities.find((c) => c._id === cityId)?.name || "City"}
            </h2>
            <span className="text-xs text-zinc-500">{localities.length} total</span>
          </div>
          {loading ? (
            <p className="text-xs text-zinc-500 p-6 text-center">Loading localities...</p>
          ) : localities.length === 0 ? (
            <p className="text-xs text-zinc-500 p-6 text-center">
              No localities in this city yet. Create the first one on the left.
            </p>
          ) : (
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {localities.map((row) => (
                <div key={row._id} className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm">{row.name}</span>
                      <span className="text-[11px] font-mono text-zinc-400">/{row.slug}</span>
                      {row.isFeatured && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 text-[10px] font-bold">
                          Featured
                        </span>
                      )}
                      {!row.isActive && (
                        <span className="px-1.5 py-0.5 rounded bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400 text-[10px] font-bold">
                          Inactive
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-zinc-500 mt-0.5">
                      Order {row.displayOrder} · {row.projectCount ?? 0} projects
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => editLocality(row)}
                      className="px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-semibold"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => toggleLocalityActive(row)}
                      disabled={busy}
                      className="px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-semibold disabled:opacity-50"
                    >
                      {row.isActive ? "Deactivate" : "Activate"}
                    </button>
                    <button
                      onClick={() => deleteLocality(row)}
                      disabled={busy || (row.projectCount ?? 0) > 0}
                      className="px-2.5 py-1 rounded-lg border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-xs font-semibold disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
