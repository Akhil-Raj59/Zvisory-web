import type { CityPriceRangeItem } from "@/models/cityOverview";
import { CitySection, CitySectionEmpty } from "./CitySectionShell";
import { CityImageTile } from "./CityImageTile";

interface Props {
  cityName: string;
  priceRanges: CityPriceRangeItem[];
}

const SEARCH_BUDGET_BOUNDS = [
  { label: "Under 1 Cr", min: 0, max: 10000000 },
  { label: "1 – 2 Cr", min: 10000000, max: 20000000 },
  { label: "2 – 3 Cr", min: 20000000, max: 30000000 },
  { label: "3 – 5 Cr", min: 30000000, max: 50000000 },
  { label: "5 Cr +", min: 50000000, max: null },
];

/**
 * Use the existing Search Page budget label when the range matches one of the
 * canonical bands. Custom admin ranges use the existing numeric minPrice /
 * maxPrice filters instead (max is exclusive, so send max - 1).
 */
function rangeFilters(cityName: string, range: CityPriceRangeItem) {
  const canonical = SEARCH_BUDGET_BOUNDS.find(
    (band) => band.min === (range.min ?? 0) && band.max === range.max
  );
  if (canonical) return { city: cityName, budget: canonical.label };

  const filters: Record<string, string | number> = { city: cityName };
  if (typeof range.min === "number" && range.min > 0) filters.minPrice = range.min;
  if (typeof range.max === "number") filters.maxPrice = range.max - 1;
  return filters;
}

/**
 * Section 5: the budget bands or admin-configured price ranges for this city.
 * Counts use the same lower-inclusive, upper-exclusive boundaries.
 */
export function CityProjectsByPriceRange({ cityName, priceRanges }: Props) {
  return (
    <CitySection title="Projects By Price Range" variant="light">
      {priceRanges.length > 0 ? (
        <div className="city-scroll-row">
          {priceRanges.map((range) => (
            <CityImageTile
              key={range.label}
              label={range.label}
              count={range.projectCount}
              filters={rangeFilters(cityName, range)}
            />
          ))}
        </div>
      ) : (
        <CitySectionEmpty message={`No price information is available for ${cityName} yet.`} />
      )}
    </CitySection>
  );
}
