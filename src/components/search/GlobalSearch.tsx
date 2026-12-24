"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ChangeEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { backendApi } from "@/lib/api";
import { buildSearchHref } from "@/lib/searchParams";
import type {
  ProjectSuggestion,
  SearchSuggestData,
  SearchSuggestion,
  SearchSuggestionType,
} from "@/models/search";

const ALL_TYPES: SearchSuggestionType[] = ["project", "city", "locality", "developer"];
const SUGGEST_CACHE_TTL_MS = 30 * 1000;
const SUGGEST_CACHE_MAX = 100;
const DEBOUNCE_MS = 260;
const MIN_QUERY_LENGTH = 2;
const DROPDOWN_GAP = 6;
const DROPDOWN_MAX_HEIGHT = 380;

const EMPTY_DATA: SearchSuggestData = {
  projects: [],
  cities: [],
  localities: [],
  developers: [],
};

interface CacheEntry {
  data: SearchSuggestData;
  expiresAt: number;
}

const suggestCache = new Map<string, CacheEntry>();

function readSuggestCache(key: string): SearchSuggestData | null {
  const entry = suggestCache.get(key);
  if (!entry) return null;
  if (Date.now() >= entry.expiresAt) {
    suggestCache.delete(key);
    return null;
  }
  return entry.data;
}

function writeSuggestCache(key: string, data: SearchSuggestData): void {
  if (suggestCache.size >= SUGGEST_CACHE_MAX) {
    const oldestKey = suggestCache.keys().next().value;
    if (oldestKey) suggestCache.delete(oldestKey);
  }
  suggestCache.set(key, { data, expiresAt: Date.now() + SUGGEST_CACHE_TTL_MS });
}

function normalizeSuggestData(response: unknown): SearchSuggestData {
  const data = (response as { data?: Partial<SearchSuggestData> } | null)?.data;
  return {
    projects: Array.isArray(data?.projects) ? (data.projects as ProjectSuggestion[]) : [],
    cities: Array.isArray(data?.cities) ? data.cities : [],
    localities: Array.isArray(data?.localities) ? data.localities : [],
    developers: Array.isArray(data?.developers) ? data.developers : [],
  };
}

interface DropdownPosition {
  left: number;
  width: number;
  maxHeight: number;
  openUp: boolean;
  top?: number;
  bottom?: number;
}

interface DisplayItem {
  suggestion: SearchSuggestion;
  index: number;
  key: string;
}

interface DisplayGroup {
  type: SearchSuggestionType;
  label: string;
  items: DisplayItem[];
}

export interface GlobalSearchProps {
  value: string;
  onChange: (value: string) => void;
  /** City name or slug passed to the suggestions API and used as navigation context. */
  city?: string;
  /** Optional navigation city context when it differs from the API city filter. */
  cityContext?: string;
  /** Suggestions per category. Clamped to 1–10 by the backend. */
  limit?: number;
  minChars?: number;
  placeholder?: string;
  ariaLabel?: string;
  /** Restrict visible categories (for example, projects only on Home Loan). */
  types?: SearchSuggestionType[];
  wrapperClassName?: string;
  wrapperStyle?: CSSProperties;
  inputClassName?: string;
  inputStyle?: CSSProperties;
  leftAdornment?: ReactNode;
  rightAdornment?: ReactNode;
  placeholderOverlay?: ReactNode;
  /** Value that should not trigger suggestions (for example, a selected Home Loan project). */
  skipQuery?: string;
  /** Set false when the parent handles selection entirely (Home Loan). */
  navigateOnSelect?: boolean;
  /** Called on Enter when no suggestion is active. */
  onSubmit?: (query: string) => void;
  /** Return true to prevent the default navigation. May be async. */
  onSelectSuggestion?: (suggestion: SearchSuggestion) => boolean | void | Promise<boolean | void>;
}

function DeveloperLogo({ name, logo }: { name: string; logo?: string }) {
  const [failed, setFailed] = useState(false);
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() || "")
    .join("");

  if (logo && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={logo}
        alt=""
        className="h-full w-full object-contain p-1"
        onError={() => setFailed(true)}
      />
    );
  }
  return <span className="text-[11px] font-bold text-[#124446]">{initials || "D"}</span>;
}

function SuggestionGlyph({ type }: { type: SearchSuggestionType }) {
  if (type === "project") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 21h18" />
        <path d="M5 21V8l7-4 7 4v13" />
        <path d="M9 21v-6h6v6" />
        <path d="M9 10h.01M15 10h.01" />
      </svg>
    );
  }
  if (type === "city") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 21h18" />
        <path d="M6 21V10h5v11" />
        <path d="M13 21V5h5v16" />
        <path d="M8 13h1M8 17h1M16 9h1M16 13h1" />
      </svg>
    );
  }
  if (type === "locality") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0z" />
        <circle cx="12" cy="10" r="2.7" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 21h16" />
      <path d="M7 21V7l5-3 5 3v14" />
      <path d="M10 11h4M10 15h4" />
    </svg>
  );
}

function SuggestionIcon({ suggestion }: { suggestion: SearchSuggestion }) {
  if (suggestion.type === "developer") {
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#124446]/10 bg-[#F8FFFB] sm:h-9 sm:w-9">
        <DeveloperLogo name={suggestion.name} logo={suggestion.logo} />
      </span>
    );
  }
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#124446]/10 bg-[#F8FFFB] text-[#124446] sm:h-9 sm:w-9">
      <SuggestionGlyph type={suggestion.type} />
    </span>
  );
}

function suggestionTitle(suggestion: SearchSuggestion): string {
  if (suggestion.type === "project") return suggestion.title;
  return suggestion.name;
}

function suggestionSubtitle(suggestion: SearchSuggestion): string {
  if (suggestion.type === "project") {
    return [suggestion.developer, suggestion.city].filter(Boolean).join(" · ");
  }
  if (suggestion.type === "city") {
    return [suggestion.state, "City"].filter(Boolean).join(" · ");
  }
  if (suggestion.type === "locality") {
    return [suggestion.cityName, "Locality"].filter(Boolean).join(" · ");
  }
  return "Developer";
}

function suggestionDedupeKey(suggestion: SearchSuggestion): string {
  const key =
    suggestion.type === "project"
      ? `${suggestion.slug || suggestion.id || suggestion.title}`
      : `${suggestion.slug || suggestion.id || suggestion.name}`;
  return `${suggestion.type}:${key.trim().toLowerCase()}`;
}

export function GlobalSearch({
  value,
  onChange,
  city,
  cityContext,
  limit = 5,
  minChars = MIN_QUERY_LENGTH,
  placeholder,
  ariaLabel = "Search projects, cities, localities and developers",
  types,
  wrapperClassName,
  wrapperStyle,
  inputClassName,
  inputStyle,
  leftAdornment,
  rightAdornment,
  placeholderOverlay,
  skipQuery,
  navigateOnSelect = true,
  onSubmit,
  onSelectSuggestion,
}: GlobalSearchProps) {
  const router = useRouter();
  const listboxId = useId().replace(/:/g, "");
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<Array<HTMLDivElement | null>>([]);
  const requestIdRef = useRef(0);
  const blurTimerRef = useRef<number | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [results, setResults] = useState<SearchSuggestData>(EMPTY_DATA);
  const [settledKey, setSettledKey] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [position, setPosition] = useState<DropdownPosition | null>(null);
  const [dropdownMounted, setDropdownMounted] = useState(false);
  const [dropdownVisible, setDropdownVisible] = useState(false);

  const safeLimit = Math.min(10, Math.max(1, Math.trunc(limit)));
  const trimmed = value.trim();
  const normalizedQuery = trimmed.toLowerCase().replace(/\s+/g, " ");
  const skipMatches =
    Boolean(skipQuery) && normalizedQuery === String(skipQuery || "").trim().toLowerCase();
  const canSearch = trimmed.length >= minChars && !skipMatches;
  const shouldShow = isOpen && canSearch;
  const activeKey = `${normalizedQuery}|${String(city || "").trim().toLowerCase()}|${safeLimit}`;
  const isWaiting = canSearch && settledKey !== activeKey && !error;
  const showLoading = loading || isWaiting;

  const navigationCity = cityContext || city || undefined;

  const typesKey = (types && types.length > 0 ? types : ALL_TYPES).join(",");

  const { displayGroups, flatItems } = useMemo(() => {
    const allowed = new Set(typesKey.split(","));
    const groups: DisplayGroup[] = [];
    const flat: SearchSuggestion[] = [];
    const seen = new Set<string>();

    const addGroup = (
      type: SearchSuggestionType,
      label: string,
      candidates: SearchSuggestion[]
    ) => {
      const items: DisplayItem[] = [];
      for (const suggestion of candidates) {
        const dedupeKey = suggestionDedupeKey(suggestion);
        if (seen.has(dedupeKey)) continue;
        seen.add(dedupeKey);
        const index = flat.length;
        flat.push(suggestion);
        items.push({
          suggestion,
          index,
          key: `${type}-${suggestion.slug || suggestion.id || index}`,
        });
      }
      if (items.length > 0) groups.push({ type, label, items });
    };

    if (allowed.has("project")) {
      addGroup(
        "project",
        "Projects",
        results.projects.map((project) => ({ ...project, type: "project" as const }))
      );
    }
    if (allowed.has("city")) {
      addGroup(
        "city",
        "Cities",
        results.cities.map((item) => ({ ...item, type: "city" as const }))
      );
    }
    if (allowed.has("locality")) {
      addGroup(
        "locality",
        "Localities",
        results.localities.map((item) => ({ ...item, type: "locality" as const }))
      );
    }
    if (allowed.has("developer")) {
      addGroup(
        "developer",
        "Developers",
        results.developers.map((item) => ({ ...item, type: "developer" as const }))
      );
    }

    return { displayGroups: groups, flatItems: flat };
  }, [results, typesKey]);

  useEffect(() => {
    if (!isOpen || !canSearch) return;

    const requestKey = activeKey;
    const cached = readSuggestCache(requestKey);
    const controller = new AbortController();
    const requestId = ++requestIdRef.current;

    const timer = window.setTimeout(async () => {
      const cachedData = cached ?? readSuggestCache(requestKey);
      if (cachedData) {
        setResults(cachedData);
        setError(false);
        setLoading(false);
        setSettledKey(requestKey);
        setActiveIndex(-1);
        return;
      }

      setLoading(true);
      setError(false);
      setResults(EMPTY_DATA);
      setSettledKey(null);
      setActiveIndex(-1);

      try {
        const response = await backendApi.getSearchSuggestions(
          { q: trimmed, city: city || undefined, limit: safeLimit },
          { signal: controller.signal }
        );
        if (controller.signal.aborted || requestId !== requestIdRef.current) return;
        const data = normalizeSuggestData(response);
        writeSuggestCache(requestKey, data);
        setResults(data);
        setError(false);
        setLoading(false);
        setSettledKey(requestKey);
        setActiveIndex(-1);
      } catch (err) {
        if (controller.signal.aborted || (err instanceof Error && err.name === "AbortError")) {
          return;
        }
        if (requestId !== requestIdRef.current) return;
        setError(true);
        setLoading(false);
        setResults(EMPTY_DATA);
        setSettledKey(requestKey);
      }
    }, cached ? 0 : DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [isOpen, canSearch, activeKey, trimmed, city, safeLimit, retryNonce]);

  const updatePosition = useCallback(() => {
    const element = wrapperRef.current;
    if (!element || typeof window === "undefined") return;
    const rect = element.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const margin = 8;
    const width = Math.min(Math.max(rect.width, 280), viewportWidth - margin * 2);
    const left = Math.max(margin, Math.min(rect.left, viewportWidth - width - margin));
    const spaceBelow = viewportHeight - rect.bottom - DROPDOWN_GAP - margin;
    const spaceAbove = rect.top - DROPDOWN_GAP - margin;
    const openUp = spaceBelow < 180 && spaceAbove > spaceBelow;
    const available = Math.max(0, openUp ? spaceAbove : spaceBelow);
    const maxHeight = Math.min(DROPDOWN_MAX_HEIGHT, Math.max(100, available));

    const nextPosition: DropdownPosition = openUp
      ? {
          left,
          width,
          maxHeight,
          openUp: true,
          bottom: viewportHeight - rect.top + DROPDOWN_GAP,
        }
      : {
          left,
          width,
          maxHeight,
          openUp: false,
          top: rect.bottom + DROPDOWN_GAP,
        };
    setPosition((previous) => {
      if (
        previous &&
        previous.left === nextPosition.left &&
        previous.width === nextPosition.width &&
        previous.maxHeight === nextPosition.maxHeight &&
        previous.openUp === nextPosition.openUp &&
        previous.top === nextPosition.top &&
        previous.bottom === nextPosition.bottom
      ) {
        return previous;
      }
      return nextPosition;
    });
  }, []);

  useEffect(() => {
    let openTimer = 0;
    let visibleTimer = 0;
    let closeTimer = 0;

    if (!shouldShow) {
      openTimer = window.setTimeout(() => setDropdownVisible(false), 0);
      closeTimer = window.setTimeout(() => setDropdownMounted(false), 160);
    } else {
      openTimer = window.setTimeout(() => {
        updatePosition();
        setDropdownMounted(true);
        visibleTimer = window.setTimeout(() => setDropdownVisible(true), 20);
      }, 0);
      window.addEventListener("resize", updatePosition);
      window.addEventListener("scroll", updatePosition, true);
    }

    return () => {
      window.clearTimeout(openTimer);
      window.clearTimeout(visibleTimer);
      window.clearTimeout(closeTimer);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [shouldShow, updatePosition]);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (wrapperRef.current?.contains(target)) return;
      if (dropdownRef.current?.contains(target)) return;
      setIsOpen(false);
      setActiveIndex(-1);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  useEffect(() => {
    if (activeIndex < 0) return;
    const option = optionRefs.current[activeIndex];
    option?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const clearBlurTimer = useCallback(() => {
    if (blurTimerRef.current) {
      window.clearTimeout(blurTimerRef.current);
      blurTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearBlurTimer(), [clearBlurTimer]);

  const closeDropdown = useCallback(() => {
    clearBlurTimer();
    setIsOpen(false);
    setActiveIndex(-1);
  }, [clearBlurTimer]);

  const navigateToSuggestion = useCallback(
    (suggestion: SearchSuggestion) => {
      if (suggestion.type === "project") {
        router.push(`/properties/${encodeURIComponent(suggestion.slug)}`);
        return;
      }
      if (suggestion.type === "city") {
        router.push(`/cities/${encodeURIComponent(suggestion.slug)}`);
        return;
      }
      if (suggestion.type === "locality") {
        router.push(
          buildSearchHref({
            locality: suggestion.name,
            city: navigationCity || suggestion.cityName || undefined,
          })
        );
        return;
      }
      router.push(
        buildSearchHref({
          developer: suggestion.name,
          city: navigationCity || undefined,
        })
      );
    },
    [router, navigationCity]
  );

  const selectSuggestion = useCallback(
    async (suggestion: SearchSuggestion) => {
      closeDropdown();
      if (onSelectSuggestion) {
        try {
          const handled = await onSelectSuggestion(suggestion);
          if (handled === true) return;
        } catch (selectionError) {
          console.error("Search suggestion selection failed", selectionError);
        }
      }
      if (!navigateOnSelect) return;
      navigateToSuggestion(suggestion);
    },
    [closeDropdown, navigateOnSelect, navigateToSuggestion, onSelectSuggestion]
  );

  const submitQuery = useCallback(() => {
    closeDropdown();
    if (onSubmit) {
      onSubmit(value.trim());
      return;
    }
    router.push(
      buildSearchHref({
        q: value.trim(),
        city: navigationCity || undefined,
      })
    );
  }, [closeDropdown, navigationCity, onSubmit, router, value]);

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    clearBlurTimer();
    onChange(event.target.value);
    setIsOpen(true);
    setError(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;

    if (event.key === "ArrowDown") {
      if (!shouldShow || flatItems.length === 0) return;
      event.preventDefault();
      setActiveIndex((current) => (current < flatItems.length - 1 ? current + 1 : 0));
      return;
    }
    if (event.key === "ArrowUp") {
      if (!shouldShow || flatItems.length === 0) return;
      event.preventDefault();
      setActiveIndex((current) => (current > 0 ? current - 1 : flatItems.length - 1));
      return;
    }
    if (event.key === "Enter") {
      if (shouldShow && activeIndex >= 0 && flatItems[activeIndex]) {
        event.preventDefault();
        void selectSuggestion(flatItems[activeIndex]);
        return;
      }
      event.preventDefault();
      submitQuery();
      return;
    }
    if (event.key === "Escape") {
      if (shouldShow || dropdownMounted) {
        event.preventDefault();
        closeDropdown();
      }
    }
  };

  const activeOptionId =
    shouldShow && activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined;

  return (
    <>
      <div
        ref={wrapperRef}
        className={wrapperClassName}
        style={{ position: "relative", display: "flex", alignItems: "center", minWidth: 0, ...wrapperStyle }}
      >
        {leftAdornment}
        {placeholderOverlay}
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label={ariaLabel}
          aria-autocomplete="list"
          aria-expanded={shouldShow}
          aria-controls={listboxId}
          aria-activedescendant={activeOptionId}
          autoComplete="off"
          spellCheck={false}
          value={value}
          placeholder={placeholder}
          onChange={handleInputChange}
          onFocus={() => {
            clearBlurTimer();
            if (error) {
              setError(false);
              setSettledKey(null);
              setRetryNonce((count) => count + 1);
            }
            setIsOpen(true);
          }}
          onClick={() => {
            if (canSearch) {
              clearBlurTimer();
              if (error) {
                setError(false);
                setSettledKey(null);
                setRetryNonce((count) => count + 1);
              }
              setIsOpen(true);
            }
          }}
          onBlur={(event) => {
            const next = event.relatedTarget as Node | null;
            if (next && (wrapperRef.current?.contains(next) || dropdownRef.current?.contains(next))) {
              return;
            }
            // Allow a touch/click on an option to complete before closing.
            clearBlurTimer();
            blurTimerRef.current = window.setTimeout(() => {
              blurTimerRef.current = null;
              const active = document.activeElement;
              if (
                active &&
                (wrapperRef.current?.contains(active) || dropdownRef.current?.contains(active))
              ) {
                return;
              }
              setIsOpen(false);
              setActiveIndex(-1);
            }, 120);
          }}
          onKeyDown={handleKeyDown}
          className={inputClassName}
          style={{ minWidth: 0, ...inputStyle }}
        />
        {isOpen && canSearch && showLoading && (
          <span
            className="ml-2 inline-block h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-[#124446]/25 border-t-[#124446]"
            aria-hidden="true"
          />
        )}
        {rightAdornment}
      </div>

      {dropdownMounted &&
        position &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={dropdownRef}
            style={{
              position: "fixed",
              left: position.left,
              width: position.width,
              ...(position.openUp ? { bottom: position.bottom } : { top: position.top }),
              maxHeight: position.maxHeight,
              zIndex: 10000,
              opacity: dropdownVisible ? 1 : 0,
              transform: dropdownVisible
                ? "translateY(0) scale(1)"
                : `translateY(${position.openUp ? 4 : -4}px) scale(0.99)`,
              transformOrigin: position.openUp ? "bottom center" : "top center",
              transition: "opacity 140ms ease-out, transform 140ms ease-out",
              pointerEvents: dropdownVisible ? "auto" : "none",
            }}
          >
            <div className="overflow-hidden rounded-xl border border-[#124446]/20 bg-white shadow-[0_10px_30px_rgba(18,68,70,0.18)]">
              <div
                id={listboxId}
                role="listbox"
                aria-label="Search suggestions"
                className="overflow-y-auto overscroll-contain py-1"
                style={{ maxHeight: position.maxHeight }}
              >
                {showLoading ? (
                  <div className="flex items-center gap-2 px-4 py-3 text-sm text-[#557173]">
                    <span
                      className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#124446]/20 border-t-[#124446]"
                      aria-hidden="true"
                    />
                    Searching...
                  </div>
                ) : error ? (
                  <div className="px-4 py-3 text-sm text-[#557173]">
                    Suggestions are unavailable right now. Press Enter to search.
                  </div>
                ) : flatItems.length === 0 ? (
                  <div className="px-4 py-3 text-sm text-[#557173]">
                    No suggestions found for &ldquo;{trimmed}&rdquo;. Press Enter to search.
                  </div>
                ) : (
                  displayGroups.map((group) => (
                    <div key={group.type} role="group" aria-label={group.label}>
                      <div className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#557173] sm:px-4">
                        {group.label}
                      </div>
                      {group.items.map((item) => {
                        const { suggestion, index, key } = item;
                        const isActive = activeIndex === index;
                        const subtitle = suggestionSubtitle(suggestion);
                        return (
                          <div
                            key={key}
                            id={`${listboxId}-option-${index}`}
                            ref={(element) => {
                              optionRefs.current[index] = element;
                            }}
                            role="option"
                            aria-selected={isActive}
                            onMouseDown={(event) => event.preventDefault()}
                            onMouseEnter={() => setActiveIndex(index)}
                            onClick={() => {
                              void selectSuggestion(suggestion);
                            }}
                            className={`flex w-full cursor-pointer items-center gap-2.5 border-l-2 px-3 py-2.5 text-left transition-colors sm:gap-3 sm:px-4 ${
                              isActive
                                ? "border-[#D3A479] bg-[#BDD4E7]/40"
                                : "border-transparent hover:bg-[#BDD4E7]/20"
                            }`}
                          >
                            <SuggestionIcon suggestion={suggestion} />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-sm font-semibold text-[#124446]">
                                {suggestionTitle(suggestion)}
                              </div>
                              {subtitle && (
                                <div className="truncate text-xs text-[#557173]">{subtitle}</div>
                              )}
                            </div>
                            {suggestion.type === "project" && suggestion.startingPrice && (
                              <span className="shrink-0 text-xs font-semibold text-[#124446]">
                                {suggestion.startingPrice}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

