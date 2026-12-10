"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSelectedCity } from "@/hooks/useSelectedCity";
import { ZvisoryLoader } from "@/components/common/ZvisoryLoader";
import { slugify } from "@/services/projectNormalizer";

interface NavbarCityDropdownProps {
  variant?: "desktop" | "mobile";
  onSelectComplete?: () => void;
}

const HK = 'var(--font-hanken, "Hanken Grotesk"), system-ui, sans-serif';

export function NavbarCityDropdown({
  variant = "desktop",
  onSelectComplete,
}: NavbarCityDropdownProps) {
  const { cities, selectedCity, loading, error, reloadCities } = useSelectedCity();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  // Navbar is navigation only: it links to the city's dedicated page and
  // never changes the global homepage/search city selection.
  const goToCityPage = (slug: string) => {
    router.push(`/cities/${slug}`);
  };

  // When already on a city page, show that city's name in the trigger.
  const pageCitySlug = pathname?.startsWith("/cities/")
    ? pathname.split("/")[2]
    : undefined;
  const pageCity = pageCitySlug
    ? cities.find((c) => (c.slug || slugify(c.name)) === pageCitySlug)
    : undefined;
  const displayCity = pageCity?.name || selectedCity;

  useEffect(() => {
    if (!open) return;
    const onOutsideClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutsideClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onOutsideClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  if (variant === "mobile") {
    return (
      <div className="px-3 py-2 rounded-lg bg-white/5 space-y-1.5">
        <label
          htmlFor="mobile-nav-city-select"
          className="block text-xs font-bold uppercase tracking-wider text-[#D3A479]"
        >
          Browse by City
        </label>
        {loading ? (
          <ZvisoryLoader variant="inline" minHeight={48} message="Loading cities..." />
        ) : error ? (
          <div className="flex items-center justify-between text-xs text-red-200 gap-2">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void reloadCities()}
              className="px-2 py-1 rounded bg-[#D3A479] text-[#124446] font-semibold"
            >
              Retry
            </button>
          </div>
        ) : cities.length === 0 ? (
          <span className="text-xs text-white/70">No cities available</span>
        ) : (
          <select
            id="mobile-nav-city-select"
            defaultValue=""
            onChange={(e) => {
              const slug = e.target.value;
              e.target.value = "";
              if (slug) goToCityPage(slug);
              onSelectComplete?.();
            }}
            className="w-full px-3 py-2 rounded-lg bg-[#0d3233] border border-[#D3A479]/40 text-sm font-semibold text-white outline-none"
          >
            <option value="" disabled>
              Select a city
            </option>
            {cities.map((c) => (
              <option key={c.slug || c.name} value={c.slug || slugify(c.name)}>
                {c.name}
              </option>
            ))}
          </select>
        )}
      </div>
    );
  }

  return (
    <div ref={wrapRef} style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select City"
        className="hover:text-[#D3A479] transition-colors"
        style={{
          fontFamily: HK,
          fontWeight: 400,
          fontSize: 16,
          lineHeight: "21px",
          color: "#F8FFFB",
          background: "transparent",
          border: "none",
          padding: 0,
          cursor: "pointer",
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        <span>{displayCity || "City"}</span>
        <svg
          width={14}
          height={14}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          style={{
            transform: open ? "rotate(180deg)" : "none",
            transition: "transform 150ms ease",
          }}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Available Cities"
          style={{
            position: "absolute",
            top: "calc(100% + 12px)",
            left: 0,
            minWidth: 210,
            maxHeight: 280,
            overflowY: "auto",
            background: "#FFFFFF",
            border: "1px solid #D3A479",
            borderRadius: 12,
            boxShadow: "0 16px 40px rgba(0, 0, 0, 0.16)",
            padding: 8,
            zIndex: 60,
          }}
        >
          {loading ? (
            <ZvisoryLoader variant="inline" minHeight={90} message="Loading cities..." />
          ) : error ? (
            <div style={{ padding: 12, textAlign: "center", fontFamily: HK, fontSize: 13, color: "#124446" }}>
              <p style={{ margin: "0 0 8px" }}>{error}</p>
              <button
                type="button"
                onClick={() => void reloadCities()}
                style={{
                  padding: "6px 12px",
                  borderRadius: 6,
                  background: "#124446",
                  color: "#F8FFFB",
                  border: "none",
                  cursor: "pointer",
                  fontSize: 12,
                }}
              >
                Retry
              </button>
            </div>
          ) : cities.length === 0 ? (
            <div style={{ padding: 12, textAlign: "center", fontFamily: HK, fontSize: 13, color: "#557173" }}>
              No cities available
            </div>
          ) : (
            cities.map((c) => {
              const isSelected = c.name.toLowerCase() === displayCity.toLowerCase();
              return (
                <button
                  key={c.slug || c.name}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    setOpen(false);
                    goToCityPage(c.slug || slugify(c.name));
                  }}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "8px 12px",
                    borderRadius: 8,
                    border: "none",
                    background: isSelected ? "rgba(18, 68, 70, 0.12)" : "transparent",
                    color: "#124446",
                    fontFamily: HK,
                    fontSize: 14,
                    fontWeight: isSelected ? 600 : 400,
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <span>{c.name}</span>
                  {isSelected && <span style={{ color: "#D3A479", fontWeight: 700 }}>✓</span>}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
