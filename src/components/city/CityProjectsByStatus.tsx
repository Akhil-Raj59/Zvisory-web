import type { CityCountItem } from "@/models/cityOverview";
import { CitySection, CitySectionEmpty } from "./CitySectionShell";
import { CityImageTile } from "./CityImageTile";

interface Props {
  cityName: string;
  statuses: CityCountItem[];
}

/**
 * Section 3: only the status labels the Home Hero / Search Page support.
 * The backend drops unmapped database values and sums their counts.
 */
export function CityProjectsByStatus({ cityName, statuses }: Props) {
  const visible = statuses.filter((item) => item.projectCount > 0);

  return (
    <CitySection title="Projects By Status" variant="light">
      {visible.length > 0 ? (
        <div className="city-scroll-row">
          {visible.map((item) => (
            <CityImageTile
              key={item.label}
              label={item.label}
              count={item.projectCount}
              minPrice={item.minPrice}
              filters={{ city: cityName, status: item.label }}
            />
          ))}
        </div>
      ) : (
        <CitySectionEmpty message={`No status data is available for ${cityName} yet.`} />
      )}
    </CitySection>
  );
}
