import type { Developer } from "@/models/developer";
import { DeveloperShowcase } from "@/components/home/DeveloperShowcase";
import { CitySection, CitySectionEmpty } from "./CitySectionShell";

interface Props {
  cityName: string;
  developers: Developer[];
}

/**
 * Section 6: developers active in this city. The shared DeveloperShowcase now
 * supports a carousel variant without changing the Homepage grid output.
 */
export function CityFeaturedDevelopers({ cityName, developers }: Props) {
  return (
    <CitySection title={`Featured Developers In ${cityName}`} variant="dark">
      {developers.length > 0 ? (
        <DeveloperShowcase developers={developers} variant="carousel" limit={developers.length} />
      ) : (
        <CitySectionEmpty message={`No verified developers are listed for ${cityName} yet.`} />
      )}
    </CitySection>
  );
}
