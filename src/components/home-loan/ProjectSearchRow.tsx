"use client";

import { useEffect, useRef, useState } from "react";
import type { HomeLoanProject } from "./homeLoanData";

interface ProjectSearchRowProps {
  cities: string[];
  city: string;
  query: string;
  suggestions: HomeLoanProject[];
  loading: boolean;
  open: boolean;
  onCityChange: (city: string) => void;
  onQueryChange: (query: string) => void;
  onFocus: () => void;
  onSelect: (project: HomeLoanProject) => void;
  onClose: () => void;
}

export function ProjectSearchRow({
  cities,
  city,
  query,
  suggestions,
  loading,
  open,
  onCityChange,
  onQueryChange,
  onFocus,
  onSelect,
  onClose,
}: ProjectSearchRowProps) {
  const [activeIndex, setActiveIndex] = useState(-1);
  const fieldRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveIndex(-1);
  }, [suggestions, open]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(suggestions.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(-1, i - 1));
    } else if (e.key === "Enter") {
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        e.preventDefault();
        onSelect(suggestions[activeIndex]);
      }
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  const showDropdown = open && query.trim().length >= 2;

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

      <div
        className="hl-search-field"
        ref={fieldRef}
        onBlur={(e) => {
          if (!fieldRef.current?.contains(e.relatedTarget as Node)) {
            onClose();
          }
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="hl-search-icon"
          src="/figma-assets/header-banner/Search.svg"
          alt=""
          aria-hidden="true"
        />
        {query === "" && <span className="hl-search-mobile-placeholder">Search</span>}
        <input
          className="hl-search-input"
          type="text"
          role="combobox"
          aria-label="Search projects"
          aria-autocomplete="list"
          aria-expanded={showDropdown}
          aria-controls="hl-search-listbox"
          aria-activedescendant={
            activeIndex >= 0 ? `hl-search-option-${activeIndex}` : undefined
          }
          autoComplete="off"
          placeholder="K Raheja Modern Vivarea"
          value={query}
          onFocus={onFocus}
          onChange={(e) => onQueryChange(e.target.value)}
          onKeyDown={handleKeyDown}
        />

        {showDropdown && (
          <div className="hl-search-dropdown">
            {loading ? (
              <div className="hl-search-empty">Searching...</div>
            ) : suggestions.length > 0 ? (
              <ul className="hl-search-list" role="listbox" id="hl-search-listbox">
                {suggestions.map((project, idx) => (
                  <li
                    key={project.id}
                    id={`hl-search-option-${idx}`}
                    role="option"
                    aria-selected={activeIndex === idx}
                    className={`hl-search-option${activeIndex === idx ? " is-active" : ""}`}
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => onSelect(project)}
                  >
                    <span className="hl-search-option-title">{project.title}</span>
                    <span className="hl-search-option-meta">
                      {project.locality} · {project.mobilePrice}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="hl-search-empty">No projects found</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
