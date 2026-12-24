"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { projectService } from "@/services/projectService";
import { Project } from "@/models/project";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ZvisoryLoader } from "@/components/common/ZvisoryLoader";
import { FilterDropdown } from "@/components/common/FilterDropdown";
import { GlobalSearch } from "@/components/search/GlobalSearch";
import type { SearchSuggestion } from "@/models/search";
import { ComparePropertiesModal } from "@/components/modals/ComparePropertiesModal";
import { useSavedProperties } from "@/hooks/useSavedProperties";
import { useCompareProperties } from "@/hooks/useCompareProperties";

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80";

const SORT_OPTIONS = [
  { value: "default", label: "Sort: Default" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "name_asc", label: "Name: A–Z" },
  { value: "location_asc", label: "Location: A–Z" },
];

function SafeImage({ src, alt, className }: { src?: string; alt: string; className?: string }) {
  const [errored, setErrored] = useState(false);
  const imgSrc = !src || errored ? FALLBACK_IMG : src;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={imgSrc} alt={alt} className={className} onError={() => setErrored(true)} />;
}

function SearchContent() {
  const searchParams = useSearchParams();

  const [allProjects, setAllProjects] = useState<Project[]>([]);
  const [filterOptions, setFilterOptions] = useState<{
    cities: string[];
    developers: string[];
    propertyTypes: string[];
    categories: string[];
    unitConfigs: string[];
    localities: string[];
  }>({ cities: [], developers: [], propertyTypes: [], categories: [], unitConfigs: [], localities: [] });
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [filterModalOpen, setFilterModalOpen] = useState(false);

  // Filters initialized from URL query parameters
  const [query, setQuery] = useState(searchParams.get("q") || searchParams.get("search") || "");
  const [debouncedQuery, setDebouncedQuery] = useState(query.trim());
  const latestRequestId = useRef(0);
  const [city, setCity] = useState(searchParams.get("city") || "All");
  const [locality, setLocality] = useState(searchParams.get("locality") || "All");
  const [category, setCategory] = useState(searchParams.get("category") || "All");
  const [developer, setDeveloper] = useState(searchParams.get("developer") || "All");
  const [propertyType, setPropertyType] = useState(
    searchParams.get("propertyType") || searchParams.get("type") || "All"
  );
  const [unitConfig, setUnitConfig] = useState(
    searchParams.get("unitConfig") || searchParams.get("bhk") || "All"
  );
  const [status, setStatus] = useState(searchParams.get("status") || "All");
  const [budget, setBudget] = useState(searchParams.get("budget") || "All");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "All");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "All");
  const [sortBy, setSortBy] = useState("default");

  // Compare & Saved hooks (versioned storage service, max 3 compare)
  const { count: compareCount, max: compareMax, isCompared, toggleCompare } = useCompareProperties();
  const { isSaved, toggleSaved } = useSavedProperties();
  const [compareModalOpen, setCompareModalOpen] = useState(
    () => searchParams.get("compare") === "true"
  );

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Load filter options on mount
  useEffect(() => {
    async function loadOptions() {
      const opts = await projectService.getFilterOptions();
      setFilterOptions({
        ...opts,
        localities: Array.isArray(opts.localities) ? opts.localities : [],
      });
    }
    loadOptions();
  }, []);

  const BUDGET_RANGES = ["Under 1 Cr", "1 – 2 Cr", "2 – 3 Cr", "3 – 5 Cr", "5 Cr +"];
  const STATUS_OPTIONS = [
    "Pre Launch",
    "New Launch",
    "Under Construction",
    "Ready to move in (New)",
    "Ready to move in (Re Sale)",
  ];

  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);

  // Debounce text search so typing does not trigger a request per key press.
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed === debouncedQuery) return;
    const timer = setTimeout(() => {
      setDebouncedQuery(trimmed);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [query, debouncedQuery]);

  // Fetch server-filtered, paginated projects
  useEffect(() => {
    const controller = new AbortController();
    const requestId = ++latestRequestId.current;

    async function fetchProjects() {
      setLoading(true);
      try {
        const res = await projectService.getPaginatedProjects(
          {
            searchQuery: debouncedQuery,
            city,
            locality,
            category,
            developer,
            propertyType,
            unitConfig,
            status,
            budget,
            minPrice,
            maxPrice,
            page,
            limit: 12,
            signal: controller.signal,
          },
          sortBy !== "default" ? sortBy : undefined
        );
        if (controller.signal.aborted || requestId !== latestRequestId.current) return;
        setFilteredProjects(res.projects);
        setTotalCount(res.total);
        setTotalPages(res.totalPages);
      } catch (e) {
        if (controller.signal.aborted || requestId !== latestRequestId.current) return;
        if (e instanceof Error && e.name === "AbortError") return;
        console.error("Failed to load search results", e);
      } finally {
        if (!controller.signal.aborted && requestId === latestRequestId.current) {
          setLoading(false);
        }
      }
    }
    fetchProjects();
    return () => controller.abort();
  }, [debouncedQuery, city, locality, category, developer, propertyType, unitConfig, status, budget, minPrice, maxPrice, sortBy, page]);

  // Keep the browser URL in sync with the active hierarchy filters.
  useEffect(() => {
    const params = new URLSearchParams();
    const entries: Array<[string, string]> = [
      ["q", query.trim()],
      ["city", city === "All" ? "" : city],
      ["locality", locality === "All" ? "" : locality],
      ["category", category === "All" ? "" : category],
      ["developer", developer === "All" ? "" : developer],
      ["propertyType", propertyType === "All" ? "" : propertyType],
      ["unitConfig", unitConfig === "All" ? "" : unitConfig],
      ["status", status === "All" ? "" : status],
      ["budget", budget === "All" ? "" : budget],
      ["minPrice", minPrice === "All" ? "" : minPrice],
      ["maxPrice", maxPrice === "All" ? "" : maxPrice],
    ];
    entries.forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `/search?${qs}` : "/search");
  }, [query, city, locality, category, developer, propertyType, unitConfig, status, budget, minPrice, maxPrice]);

  function resetFilters() {
    setQuery("");
    setCity("All");
    setLocality("All");
    setCategory("All");
    setDeveloper("All");
    setPropertyType("All");
    setUnitConfig("All");
    setStatus("All");
    setBudget("All");
    setMinPrice("All");
    setMaxPrice("All");
    setSortBy("default");
    setPage(1);
  }

  const activeFilterCount = [city, locality, category, developer, propertyType, unitConfig, status, budget, minPrice, maxPrice].filter(
    (v) => v !== "All"
  ).length + (query.trim() ? 1 : 0);

  const handleSearchSubmit = (submittedQuery: string) => {
    const nextQuery = submittedQuery.trim();
    setQuery(nextQuery);
    setDebouncedQuery(nextQuery);
    setPage(1);
  };

  const handleSelectSuggestion = (suggestion: SearchSuggestion): boolean => {
    if (suggestion.type === "locality") {
      setLocality(suggestion.name);
      if (city === "All" && suggestion.cityName) setCity(suggestion.cityName);
      setQuery("");
      setDebouncedQuery("");
      setPage(1);
      return true;
    }
    if (suggestion.type === "developer") {
      setDeveloper(suggestion.name);
      setQuery("");
      setDebouncedQuery("");
      setPage(1);
      return true;
    }
    return false;
  };

  return (
    <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Search Bar & Controls */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <GlobalSearch
            value={query}
            onChange={setQuery}
            city={city !== "All" ? city : undefined}
            limit={5}
            placeholder="Search by project, developer, city, location..."
            ariaLabel="Search projects, cities, localities and developers"
            wrapperClassName="relative w-full md:flex-1"
            inputClassName="w-full min-w-0 pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#124446]"
            leftAdornment={
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                🔍
              </span>
            }
            onSubmit={handleSearchSubmit}
            onSelectSuggestion={handleSelectSuggestion}
          />

          <div className="flex items-center gap-3 w-full md:w-auto justify-between sm:justify-end flex-wrap">
            {/* Sort */}
            <FilterDropdown
              ariaLabel="Sort properties"
              value={sortBy}
              onChange={setSortBy}
              options={SORT_OPTIONS}
              menuWidth={210}
              style={{ width: 190 }}
            />

            {/* View Mode Toggle */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl">
              <button
                onClick={() => setViewMode("grid")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  viewMode === "grid"
                    ? "bg-[#124446] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Grid
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  viewMode === "list"
                    ? "bg-[#124446] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                List
              </button>
            </div>

            {/* Filters trigger */}
            <button
              onClick={() => setFilterModalOpen(true)}
              className="relative px-4 py-2 rounded-xl bg-[#BDD4E7]/40 hover:bg-[#BDD4E7] text-[#124446] text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5"
            >
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="w-4 h-4 flex items-center justify-center rounded-full bg-[#124446] text-white text-[9px] font-black">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Compare trigger */}
            {compareCount > 0 && (
              <button
                onClick={() => setCompareModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-[#D3A479] text-[#124446] text-xs font-bold uppercase tracking-wider shadow-md"
              >
                Compare ({compareCount}/{compareMax})
              </button>
            )}
          </div>
        </div>

        {/* Quick Filter Chips: City */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs overflow-x-auto">
          <span className="font-bold text-slate-400 uppercase tracking-wider shrink-0">Cities:</span>
          {["All", ...filterOptions.cities].map((c) => (
            <button
              key={c}
              onClick={() => setCity(c)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors shrink-0 ${
                city === c
                  ? "bg-[#124446] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {c === "All" ? "All Cities" : c}
            </button>
          ))}
        </div>

        {/* Quick Filter Chips: Budget */}
        <div className="flex flex-wrap items-center gap-2 text-xs overflow-x-auto">
          <span className="font-bold text-slate-400 uppercase tracking-wider shrink-0">Budget:</span>
          {BUDGET_RANGES.map((b) => (
            <button
              key={b}
              onClick={() => setBudget(budget === b ? "All" : b)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors shrink-0 ${
                budget === b
                  ? "bg-[#D3A479] text-[#124446]"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {b}
            </button>
          ))}
        </div>

        {/* Results count */}
        <div className="text-xs text-slate-500 pt-1 border-t border-slate-100 flex items-center justify-between">
          <span>
            {loading
              ? "Loading..."
              : `Showing ${filteredProjects.length} of ${totalCount} projects (Page ${page} of ${totalPages})`}
          </span>
          {activeFilterCount > 0 && (
            <button
              onClick={resetFilters}
              className="text-[#D3A479] font-bold hover:underline"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Listings */}
      {loading ? (
        <ZvisoryLoader variant="inline" minHeight={320} message="Loading properties..." />
      ) : filteredProjects.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-slate-200 p-8 space-y-3">
          <div className="text-4xl">🏙️</div>
          <h3 className="text-lg font-bold text-slate-800">No projects match your search</h3>
          <p className="text-xs text-slate-500">Try broadening your search or resetting filters.</p>
          <button
            onClick={resetFilters}
            className="px-4 py-2 rounded-xl bg-[#124446] text-white text-xs font-bold"
          >
            Reset All Filters
          </button>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((proj) => (
            <div
              key={proj.slug}
              className="group bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between"
            >
              <div className="relative h-52 w-full overflow-hidden bg-slate-100">
                <SafeImage
                  src={proj.image}
                  alt={proj.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {proj.status && (
                  <div className="absolute top-3 left-3 bg-[#124446] text-white text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-md">
                    {proj.status}
                  </div>
                )}
                <div className="absolute top-3 right-3 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleSaved(proj)}
                    aria-label={isSaved(proj.slug) ? `Remove ${proj.title} from saved` : `Save ${proj.title}`}
                    className="w-7 h-7 rounded-md bg-white/90 flex items-center justify-center shadow-sm cursor-pointer"
                  >
                    <svg width={14} height={14} viewBox="0 0 24 24" fill={isSaved(proj.slug) ? "#124446" : "none"} stroke="#124446" strokeWidth="2.2">
                      <path d="M5 3h14a1 1 0 0 1 1 1v17l-8-4-8 4V4a1 1 0 0 1 1-1z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => toggleCompare(proj)}
                    className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase transition-colors shadow-sm cursor-pointer ${
                      isCompared(proj.slug)
                        ? "bg-[#D3A479] text-[#124446]"
                        : "bg-black/60 text-white hover:bg-black"
                    }`}
                  >
                    {isCompared(proj.slug) ? "✓ Comparing" : "+ Compare"}
                  </button>
                </div>
                <div className="absolute bottom-3 right-3 bg-white text-[#124446] font-bold text-xs px-3 py-1 rounded-lg shadow-sm">
                  {proj.startingPrice}
                </div>
              </div>

              <div className="p-4 flex flex-col justify-between flex-1 space-y-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8693AB]">
                    {proj.categories[0] || proj.propertyType} · {proj.city}
                  </span>
                  <h3 className="font-bold text-slate-900 text-base group-hover:text-[#124446] transition-colors leading-snug mt-0.5">
                    {proj.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">📍 {proj.location}</p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {proj.unitType.slice(0, 3).map((u) => (
                      <span key={u} className="px-2 py-0.5 bg-[#BDD4E7]/30 text-[#124446] rounded text-[10px] font-semibold">
                        {u}
                      </span>
                    ))}
                  </div>
                </div>

                <Link
                  href={`/properties/${proj.slug}`}
                  className="w-full py-2.5 rounded-xl bg-[#124446] hover:bg-[#0d3335] text-white text-xs font-bold uppercase tracking-wider text-center block transition-colors"
                >
                  View Details →
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredProjects.map((proj) => (
            <div
              key={proj.slug}
              className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row"
            >
              <div className="sm:w-64 h-48 sm:h-auto shrink-0 relative bg-slate-100">
                <SafeImage
                  src={proj.image}
                  alt={proj.title}
                  className="w-full h-full object-cover"
                />
                {proj.status && (
                  <div className="absolute top-2 left-2 bg-[#124446] text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded">
                    {proj.status}
                  </div>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#8693AB]">
                        {proj.categories[0] || proj.propertyType} · {proj.city}
                      </span>
                      <h3 className="font-bold text-slate-900 text-lg">{proj.title}</h3>
                      <p className="text-xs text-slate-500">📍 {proj.location}</p>
                    </div>
                    <span className="text-base font-black text-[#124446] shrink-0">{proj.startingPrice}</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-2 line-clamp-2">{proj.overview.description}</p>
                  <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-slate-700">
                    {proj.unitSizes && (
                      <span className="px-2 py-0.5 rounded-md bg-slate-100">Area: {proj.unitSizes}</span>
                    )}
                    {proj.developer && (
                      <span className="px-2 py-0.5 rounded-md bg-slate-100">By: {proj.developer}</span>
                    )}
                    {proj.reraNumber && (
                      <span className="px-2 py-0.5 rounded-md bg-[#BDD4E7]/30 text-[#124446]">RERA ✓</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <Link
                    href={`/properties/${proj.slug}`}
                    className="px-5 py-2.5 rounded-xl bg-[#124446] hover:bg-[#0d3335] text-white text-xs font-bold uppercase tracking-wider transition-colors"
                  >
                    View Details →
                  </Link>
                  <button
                    onClick={() => toggleCompare(proj)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      isCompared(proj.slug)
                        ? "bg-[#D3A479] text-[#124446]"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {isCompared(proj.slug) ? "✓ Comparing" : "+ Compare"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSaved(proj)}
                    aria-label={isSaved(proj.slug) ? `Remove ${proj.title} from saved` : `Save ${proj.title}`}
                    className="px-3 py-2 rounded-xl border border-[#D3A479] bg-white text-[#124446] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <svg width={13} height={13} viewBox="0 0 24 24" fill={isSaved(proj.slug) ? "#124446" : "none"} stroke="#124446" strokeWidth="2.2">
                      <path d="M5 3h14a1 1 0 0 1 1 1v17l-8-4-8 4V4a1 1 0 0 1 1-1z" />
                    </svg>
                    {isSaved(proj.slug) ? "Saved" : "Save"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-6 pb-2">
          <button
            onClick={() => {
              setPage((p) => Math.max(1, p - 1));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            disabled={page <= 1}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors shadow-xs"
          >
            ← Previous
          </button>
          <span className="text-xs font-semibold text-slate-600">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => {
              setPage((p) => Math.min(totalPages, p + 1));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            disabled={page >= totalPages}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors shadow-xs"
          >
            Next →
          </button>
        </div>
      )}

      {/* Compare Modal (reusing shared ComparePropertiesModal, max 3) */}
      <ComparePropertiesModal
        isOpen={compareModalOpen}
        onClose={() => setCompareModalOpen(false)}
      />

      {/* Advanced Filter Modal */}
      {filterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl space-y-4 border max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="text-base font-bold text-slate-900">Advanced Filters</h3>
              <button
                onClick={() => setFilterModalOpen(false)}
                className="text-slate-400 hover:text-slate-800 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <FilterSelect
                label="City"
                value={city}
                onChange={setCity}
                options={filterOptions.cities}
                allLabel="All Cities"
              />
              <FilterSelect
                label="Locality"
                value={locality}
                onChange={setLocality}
                options={filterOptions.localities}
                allLabel="All Localities"
              />
              <FilterSelect
                label="Category"
                value={category}
                onChange={setCategory}
                options={filterOptions.categories}
                allLabel="All Categories"
              />
              <FilterSelect
                label="Property Type"
                value={propertyType}
                onChange={setPropertyType}
                options={filterOptions.propertyTypes}
                allLabel="All Property Types"
              />
              <FilterSelect
                label="Developer"
                value={developer}
                onChange={setDeveloper}
                options={filterOptions.developers}
                allLabel="All Developers"
              />
              <FilterSelect
                label="Unit Configuration"
                value={unitConfig}
                onChange={setUnitConfig}
                options={filterOptions.unitConfigs}
                allLabel="All Configurations"
              />
              <FilterSelect
                label="Construction Status"
                value={status}
                onChange={setStatus}
                options={STATUS_OPTIONS}
                allLabel="All Statuses"
              />
              <div className="space-y-1.5">
                <label className="block font-bold uppercase text-slate-500">Budget</label>
                <FilterDropdown
                  ariaLabel="Budget"
                  value={budget}
                  onChange={setBudget}
                  options={[
                    { value: "All", label: "All Budgets" },
                    ...BUDGET_RANGES.map((b) => ({ value: b, label: b })),
                  ]}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block font-bold uppercase text-slate-500">Sort By</label>
                <FilterDropdown
                  ariaLabel="Sort By"
                  value={sortBy}
                  onChange={setSortBy}
                  options={SORT_OPTIONS}
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={resetFilters}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-colors"
              >
                Reset
              </button>
              <button
                onClick={() => setFilterModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-[#124446] text-white font-bold text-xs"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
  allLabel,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  allLabel: string;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block font-bold uppercase text-slate-500">{label}</label>
      <FilterDropdown
        ariaLabel={label}
        value={value}
        onChange={onChange}
        options={[
          { value: "All", label: allLabel },
          ...options.map((opt) => ({ value: opt, label: opt })),
        ]}
      />
    </div>
  );
}

export default function SearchPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">
      <Header />
      <Suspense
        fallback={<ZvisoryLoader variant="page" message="Loading properties..." />}
      >
        <SearchContent />
      </Suspense>
      <Footer />
    </div>
  );
}