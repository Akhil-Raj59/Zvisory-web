"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { City } from "@/models/city";
import type { Developer } from "@/models/developer";
import { useSelectedCity } from "@/hooks/useSelectedCity";
import { FilterDropdown } from "@/components/common/FilterDropdown";
import { GlobalSearch } from "@/components/search/GlobalSearch";

interface HomeHeroProps {
  cities?: City[];
  developers?: Developer[];
  /** Current city name on a city route. Keeps the dropdown in sync. */
  activeCity?: string;
  /** Navigate to /cities/:slug when the city dropdown changes. Off on Homepage. */
  navigateOnCitySelect?: boolean;
}

const HK = 'var(--font-hanken,"Hanken Grotesk"),sans-serif';
const PJ = 'var(--font-plus-jakarta,"Plus Jakarta Sans"),sans-serif';

/** Caret icon using Figma SVG */
function Caret() {
  return (
    <img
      src="/figma-assets/header-banner/arrow_drop_down_.svg"
      alt=""
      width={16}
      height={16}
      style={{ display: "block", flexShrink: 0 }}
    />
  );
}

export function HomeHero({
  cities = [],
  developers = [],
  activeCity,
  navigateOnCitySelect = false,
}: HomeHeroProps) {
  const router = useRouter();
  const { cities: liveCities, selectedCity, setSelectedCity } = useSelectedCity();

  const availableCities = liveCities.length > 0 ? liveCities : cities;
  const [city, setCity] = useState(activeCity || selectedCity || "All");

  // The Hero dropdown is the main controller: picking a city here updates
  // the global selected city that drives the homepage sections and search.
  function handleCityChange(value: string) {
    setCity(value);
    if (value && value !== "All") {
      setSelectedCity(value);
    }
    if (navigateOnCitySelect) {
      if (!value || value === "All") {
        router.push("/");
        return;
      }
      const match = availableCities.find(
        (c) => c.name.toLowerCase() === value.toLowerCase()
      );
      const slug = match?.slug || match?.id || value.toLowerCase().replace(/\s+/g, "-");
      router.push(`/cities/${slug}`);
    }
  }

  // Keep the local search field in sync if the global city changes elsewhere.
  const [lastSyncedCity, setLastSyncedCity] = useState(selectedCity);
  const [lastActiveCity, setLastActiveCity] = useState(activeCity);
  if (activeCity && activeCity !== lastActiveCity) {
    setLastActiveCity(activeCity);
    setCity(activeCity);
  }
  if (selectedCity && selectedCity !== lastSyncedCity) {
    setLastSyncedCity(selectedCity);
    if (!activeCity) setCity(selectedCity);
  }

  const cityScopedDevelopers =
    selectedCity && developers.length > 0
      ? (() => {
          const matched = developers.filter((d) =>
            d.citiesActive?.some((c) => c.toLowerCase() === selectedCity.toLowerCase())
          );
          return matched.length > 0 ? matched : developers;
        })()
      : developers;

  const [query, setQuery] = useState("");
  const [propertyType, setPropertyType] = useState("All");
  const [bhk, setBhk] = useState("All");
  const [status, setStatus] = useState("All");
  const [budget, setBudget] = useState("All");
  const [developer, setDeveloper] = useState("All");
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  function handleDetectCity() {
    if (typeof window === "undefined" || !navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }
    setDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setDetectingLocation(false);
        const { latitude, longitude } = pos.coords;
        // Known active cities with coordinates
        const cityCoords = [
          { name: "Hyderabad", lat: 17.3850, lon: 78.4867 },
          { name: "Bengaluru", lat: 12.9716, lon: 77.5946 },
          { name: "Gurugram", lat: 28.4595, lon: 77.0266 },
          { name: "Mumbai", lat: 19.0760, lon: 72.8777 },
          { name: "Pune", lat: 18.5204, lon: 73.8567 },
          { name: "Noida", lat: 28.5355, lon: 77.3910 },
        ];
        let closest = "Hyderabad";
        let minDist = Infinity;
        for (const c of cityCoords) {
          const d = Math.hypot(c.lat - latitude, c.lon - longitude);
          if (d < minDist) {
            minDist = d;
            closest = c.name;
          }
        }
        handleCityChange(closest);
      },
      (err) => {
        setDetectingLocation(false);
        console.warn("Geolocation denied or timed out:", err.message);
        if (city === "All") {
          handleCityChange("Hyderabad");
        }
      },
      { timeout: 8000 }
    );
  }

  function submitSearch() {
    const params = new URLSearchParams();
    const searchCity = city && city !== "All" ? city : selectedCity;
    if (searchCity) params.set("city", searchCity);
    if (query.trim()) params.set("q", query.trim());
    if (propertyType !== "All") {
      params.set("propertyType", propertyType);
      params.set("type", propertyType);
    }
    if (bhk !== "All") {
      params.set("unitConfig", bhk);
      params.set("bhk", bhk);
    }
    if (status !== "All") params.set("status", status);
    if (budget !== "All") params.set("budget", budget);
    if (developer !== "All") params.set("developer", developer);

    const qs = params.toString();
    router.push(qs ? `/search?${qs}` : "/search");
  }

  const filterWrapStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 4,
    cursor: "pointer",
    position: "relative",
    minWidth: 0,
    width: "100%",
  };

  return (
    <>
      {/* ── Responsive overrides injected as a <style> tag ── */}
      <style>{`
        .hero-section {
          position: relative;
          height: 736px;
          min-height: 700px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 30px;
          border-bottom: 1px solid #F8FFFB;
          overflow: hidden;
          padding: 60px 16px;
          box-sizing: border-box;
        }
        .hero-search-wrapper {
          position: relative;
          z-index: 1;
          width: 780px;
          max-width: 100%;
          display: flex;
          flex-direction: column;
          gap: 16px;
          align-items: center;
        }
        .hero-heading-block {
          width: 780px;
          max-width: 100%;
          text-align: center;
          position: relative;
          z-index: 1;
        }
        .hero-filter-bar {
          width: 740px;
          max-width: 100%;
          min-height: 55px;
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          align-items: center;
          gap: 16px;
          padding: 10px 24px;
          background: #F8FFFB;
          border: 1px solid #124446;
          border-radius: 6px;
          box-sizing: border-box;
        }
        @media (min-width: 1024px) and (max-width: 1279px) {
          .hero-section {
            padding: 48px 24px !important;
          }
        }
      `}</style>

      <section className="hero-section">
        {/* ── Background image ── */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/figma-assets/header-banner/banner-image.png"
          alt=""
          aria-hidden="true"
          className="hero-bg-desktop"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center",
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/home-mobile/hero-bg.png"
          alt=""
          aria-hidden="true"
          className="hero-bg-mobile"
          style={{
            display: "none",
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center",
          }}
        />

        {/* ── Gradient overlay ── */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(18, 68, 70, 0.75) 30%, rgba(18, 68, 70, 0.25) 68.27%, #F8FFFB 100%)",
          }}
        />

        {/* ── Heading block ── */}
        <div className="hero-heading-block">
          <h1
            className="hero-title"
            style={{
              fontFamily: PJ,
              fontWeight: 500,
              fontSize: 56,
              lineHeight: "71px",
              color: "#FFFFFF",
              margin: 0,
              textAlign: "center",
            }}
          >
            <span className="hero-heading-line1">Find Your Dream Home,</span>
            <br />
            <span className="hero-heading-line2">Not Just A Property.</span>
          </h1>
        </div>

        {/* ── Search card wrapper ── */}
        <div className="hero-search-wrapper">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitSearch();
            }}
            style={{ width: "100%", display: "contents" }}
          >

            {/* ── Top bar (Frame 12) ── */}
            <div
              className="hero-top-bar"
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "16px",
                background: "#F8FFFB",
                border: "1px solid #124446",
                borderRadius: 8,
                boxSizing: "border-box",
                gap: 16,
              }}
            >
              {/* City select dropdown (Frame 9 — simple, clean, no decorative location pin) */}
              <div
                className="hero-city-select"
                style={{
                  position: "relative",
                  width: 135,
                  height: 43,
                  background: "#F8FFFB",
                  border: "1px solid #124446",
                  borderRadius: 5,
                  display: "flex",
                  alignItems: "center",
                  padding: "0 10px",
                  boxSizing: "border-box",
                  flexShrink: 0,
                }}
              >
                <select
                  value={city}
                  onChange={(e) => handleCityChange(e.target.value)}
                  aria-label="Select City"
                  style={{
                    width: "100%",
                    height: "100%",
                    background: "transparent",
                    border: "none",
                    color: "#124446",
                    fontFamily: HK,
                    fontSize: 16,
                    fontWeight: 400,
                    appearance: "none",
                    WebkitAppearance: "none",
                    cursor: "pointer",
                    outline: "none",
                    paddingRight: 20,
                  }}
                >
                  <option value="All">City</option>
                  {availableCities.length > 0 ? (
                    availableCities.map((c) => (
                      <option key={c.id || c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="Gurugram">Gurugram</option>
                      <option value="Bengaluru">Bengaluru</option>
                      <option value="Hyderabad">Hyderabad</option>
                      <option value="Mumbai">Mumbai</option>
                      <option value="Pune">Pune</option>
                      <option value="Noida">Noida</option>
                    </>
                  )}
                </select>
                <div style={{ position: "absolute", right: 8, pointerEvents: "none" }}>
                  <Caret />
                </div>
              </div>

              {/* Search input with search icon on left & location-pin on right */}
              <GlobalSearch
                value={query}
                onChange={setQuery}
                city={city && city !== "All" ? city : selectedCity || undefined}
                limit={5}
                placeholder="Search by Project, Locality or Developer..."
                ariaLabel="Search projects, cities, localities and developers"
                wrapperClassName="hero-search-input"
                wrapperStyle={{
                  position: "relative",
                  height: 43,
                  background: "#F8FFFB",
                  border: "1px solid #124446",
                  borderRadius: 5,
                  display: "flex",
                  alignItems: "center",
                  padding: "0 12px",
                  gap: 10,
                  boxSizing: "border-box",
                  flexGrow: 1,
                  flexShrink: 1,
                  minWidth: 0,
                }}
                inputStyle={{
                  width: "100%",
                  height: "100%",
                  background: "transparent",
                  border: "none",
                  fontFamily: HK,
                  fontSize: 15,
                  fontWeight: 400,
                  color: "#124446",
                  outline: "none",
                  padding: 0,
                }}
                leftAdornment={
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src="/figma-assets/header-banner/Search.svg"
                    alt=""
                    width={18}
                    height={18}
                    style={{ display: "block", flexShrink: 0 }}
                  />
                }
                rightAdornment={
                  /* Location pin icon (detect nearest city per Figma desktop) */
                  <button
                    type="button"
                    onClick={handleDetectCity}
                    disabled={detectingLocation}
                    title={detectingLocation ? "Detecting nearest city..." : "Detect nearest city"}
                    aria-label="Detect nearest city"
                    className="hero-detect-desktop"
                    style={{
                      background: "none",
                      border: "none",
                      padding: 2,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      outline: "none",
                      opacity: detectingLocation ? 0.4 : 1,
                      transition: "opacity 0.2s ease",
                      flexShrink: 0,
                      width: 20,
                      height: 20,
                    }}
                  >
                    <svg
                      width={18}
                      height={22}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#124446"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </button>
                }
                onSubmit={() => submitSearch()}
              />

              {/* Mobile-only Tune Filter Toggle Button */}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen((v) => !v)}
                aria-label="Toggle property filters"
                aria-expanded={mobileFiltersOpen}
                className="hero-filter-toggle-btn"
                style={{
                  display: "none",
                  background: "transparent",
                  border: "none",
                  padding: 4,
                  cursor: "pointer",
                  flexShrink: 0,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/home-mobile/icon-tune-filter.svg"
                  alt=""
                  width={16}
                  height={16}
                  style={{ width: 16, height: 16, display: "block" }}
                />
              </button>

              {/* Search button */}
              <button
                type="submit"
                className="hero-search-btn"
                style={{
                  height: 43,
                  background: "#124446",
                  color: "#F8FFFB",
                  border: "none",
                  borderRadius: 5,
                  padding: "0 28px",
                  fontFamily: HK,
                  fontSize: 16,
                  fontWeight: 400,
                  cursor: "pointer",
                  flexShrink: 0,
                  whiteSpace: "nowrap",
                  boxShadow: "2px 4px 4px rgba(0, 0, 0, 0.25)",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                Search
              </button>
            </div>

            {/* ── Filter bar (Frame 404 / Frame 19) ── */}
            <div className={`hero-filter-bar${mobileFiltersOpen ? " is-mobile-open" : ""}`}>
              {/* Property Type */}
              <div style={filterWrapStyle}>
                <FilterDropdown
                  variant="ghost"
                  ariaLabel="Property Type"
                  value={propertyType}
                  onChange={setPropertyType}
                  menuWidth={200}
                  options={[
                    { value: "All", label: "Property Type" },
                    { value: "High Rise", label: "High Rise" },
                    { value: "Low Rise", label: "Low Rise" },
                    { value: "Plots", label: "Plots" },
                    { value: "Commercial", label: "Commercial" },
                  ]}
                />
              </div>

              {/* Configuration */}
              <div style={filterWrapStyle}>
                <FilterDropdown
                  variant="ghost"
                  ariaLabel="Configuration"
                  value={bhk}
                  onChange={setBhk}
                  menuWidth={180}
                  options={[
                    { value: "All", label: "Configuration" },
                    { value: "1 BHK", label: "1 BHK" },
                    { value: "2 BHK", label: "2 BHK" },
                    { value: "3 BHK", label: "3 BHK" },
                    { value: "4 BHK", label: "4 BHK" },
                    { value: "4+ BHK", label: "4+ BHK" },
                  ]}
                />
              </div>

              {/* Status */}
              <div style={filterWrapStyle}>
                <FilterDropdown
                  variant="ghost"
                  ariaLabel="Status"
                  value={status}
                  onChange={setStatus}
                  menuWidth={250}
                  options={[
                    { value: "All", label: "Status" },
                    { value: "Pre Launch", label: "Pre Launch" },
                    { value: "New Launch", label: "New Launch" },
                    { value: "Under Construction", label: "Under Construction" },
                    { value: "Ready to move in (New)", label: "Ready to move in (New)" },
                    { value: "Ready to move in (Re Sale)", label: "Ready to move in (Re Sale)" },
                  ]}
                />
              </div>

              {/* Budget */}
              <div style={filterWrapStyle}>
                <FilterDropdown
                  variant="ghost"
                  ariaLabel="Budget"
                  value={budget}
                  onChange={setBudget}
                  menuWidth={220}
                  options={[
                    { value: "All", label: "Budget" },
                    { value: "Under 1 Cr", label: "Under ₹1 Cr" },
                    { value: "1 – 2 Cr", label: "₹1 – 2 Cr" },
                    { value: "2 – 3 Cr", label: "₹2 – 3 Cr" },
                    { value: "3 – 5 Cr", label: "₹3 – 5 Cr" },
                    { value: "5 Cr +", label: "₹5 Cr +" },
                  ]}
                />
              </div>

              {/* Developer */}
              <div style={filterWrapStyle}>
                <FilterDropdown
                  variant="ghost"
                  ariaLabel="Developer"
                  value={developer}
                  onChange={setDeveloper}
                  menuWidth={230}
                  options={[
                    { value: "All", label: "Developer" },
                    ...(cityScopedDevelopers.length > 0
                      ? cityScopedDevelopers.map((d) => ({ value: d.name, label: d.name }))
                      : ["DLF", "Godrej Properties", "Prestige Group", "Sobha", "Oberoi Realty"].map(
                          (name) => ({ value: name, label: name })
                        )),
                  ]}
                />
              </div>
            </div>

          </form>
        </div>
      </section>
    </>
  );
}