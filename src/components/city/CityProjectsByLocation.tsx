import type { CityMicroMarketItem } from "@/models/cityOverview";
import { CitySection, CitySectionEmpty } from "./CitySectionShell";
import { CityLocalityCard } from "./CityLocalityCard";

interface Props {
  cityName: string;
  microMarkets: CityMicroMarketItem[];
}

/** Section 2: distinct micromarkets of published projects in this city. */
export function CityProjectsByLocation({ cityName, microMarkets }: Props) {
  return (
    <CitySection title="Projects By Location" variant="dark">
      {microMarkets.length > 0 ? (
        <div className="city-scroll-row">
          {microMarkets.map((item) => (
            <CityLocalityCard key={item.name} cityName={cityName} location={item} />
          ))}
        </div>
      ) : (
        <CitySectionEmpty message={`No micro-markets are listed for ${cityName} yet.`} />
      )}
    </CitySection>
  );
}
