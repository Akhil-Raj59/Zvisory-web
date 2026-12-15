import type { CityPriceRangeItem } from "@/models/cityOverview";
import { CitySection, CitySectionEmpty } from "./CitySectionShell";
import { CityImageTile } from "./CityImageTile";

interface Props {
  cityName: string;
  priceRanges: CityPriceRangeItem[];
}

/**
 * Section 5: the five budget bands already used by the Search Page. Bands are
 * contiguous and non-overlapping, so a project is counted exactly once.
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
              filters={{ city: cityName, budget: range.label }}
            />
          ))}
        </div>
      ) : (
        <CitySectionEmpty message={`No price information is available for ${cityName} yet.`} />
      )}
    </CitySection>
  );
}
