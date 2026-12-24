"use client";

import { GlobalSearch } from "@/components/search/GlobalSearch";
import type { SearchSuggestion } from "@/models/search";

interface ProjectSearchRowProps {
  cities: string[];
  city: string;
  query: string;
  selectedTitle?: string;
  onCityChange: (city: string) => void;
  onQueryChange: (query: string) => void;
  onSelectSuggestion: (
    suggestion: SearchSuggestion
  ) => boolean | void | Promise<boolean | void>;
}

export function ProjectSearchRow({
  cities,
  city,
  query,
  selectedTitle,
  onCityChange,
  onQueryChange,
  onSelectSuggestion,
}: ProjectSearchRowProps) {
  return (
    <div className="hl-search-row">
      <div className="hl-select-wrap">
        <select
          className="hl-select"
          aria-label="Select city"
          value={city}
          onChange={(e) => onCityChange(e.target.value)}
        >
          <option value="">City</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="hl-select-chevron"
          src="/home-loan/chevron-down.svg"
          alt=""
          aria-hidden="true"
        />
      </div>

      <GlobalSearch
        value={query}
        onChange={onQueryChange}
        city={city || undefined}
        limit={8}
        placeholder="K Raheja Modern Vivarea"
        ariaLabel="Search projects"
        types={["project"]}
        wrapperClassName="hl-search-field"
        inputClassName="hl-search-input"
        skipQuery={selectedTitle}
        navigateOnSelect={false}
        onSelectSuggestion={onSelectSuggestion}
        leftAdornment={
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className="hl-search-icon"
            src="/figma-assets/header-banner/Search.svg"
            alt=""
            aria-hidden="true"
          />
        }
        placeholderOverlay={
          query === "" ? <span className="hl-search-mobile-placeholder">Search</span> : null
        }
      />
    </div>
  );
}
