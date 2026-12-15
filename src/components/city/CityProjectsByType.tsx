import type { CityCountItem } from "@/models/cityOverview";
import { CitySection, CitySectionEmpty } from "./CitySectionShell";
import { CityImageTile } from "./CityImageTile";

interface Props {
  cityName: string;
  propertyTypes: CityCountItem[];
}

/**
 * Section 4: only the property types offered by the Home Hero / Search Page
 * (High Rise, Low Rise, Plots, Commercial).
 */
export function CityProjectsByType({ cityName, propertyTypes }: Props) {
  const visible = propertyTypes.filter((item) => item.projectCount > 0);

  return (
    <CitySection title="Projects By Type" variant="dark">
      {visible.length > 0 ? (
        <div className="city-scroll-row">
          {visible.map((item) => (
            <CityImageTile
              key={item.label}
              label={item.label}
              count={item.projectCount}
              minPrice={item.minPrice}
              filters={{ city: cityName, propertyType: item.label }}
            />
          ))}
        </div>
      ) : (
        <CitySectionEmpty message={`No property types are listed for ${cityName} yet.`} />
      )}
    </CitySection>
  );
}
