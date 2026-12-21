import type { CityLocalityItem } from "@/models/cityOverview";
import { CitySection, CitySectionEmpty } from "./CitySectionShell";
import { CityLocalityCard } from "./CityLocalityCard";

interface Props {
  cityName: string;
  localities: CityLocalityItem[];
}

/** Section 2: localities enabled for this city page with live project counts. */
export function CityProjectsByLocation({ cityName, localities }: Props) {
  return (
    <CitySection title="Projects By Locality" variant="dark">
      {localities.length > 0 ? (
        <div className="city-scroll-row">
          {localities.map((item) => (
            <CityLocalityCard
              key={item._id || item.localityId || item.slug || item.name}
              cityName={cityName}
              location={item}
            />
          ))}
        </div>
      ) : (
        <CitySectionEmpty message={`No localities are listed for ${cityName} yet.`} />
      )}
    </CitySection>
  );
}
