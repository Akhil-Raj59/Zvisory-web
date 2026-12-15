import Link from "next/link";
import type { CityTopSearch } from "@/models/cityOverview";
import { buildSearchHref } from "@/lib/searchParams";
import { CitySection } from "./CitySectionShell";

interface Props {
  cityName: string;
  searches: CityTopSearch[];
}

/**
 * Section 7: popular searches built on the server from the same aggregates.
 * Every link uses the existing Search Page parameter names.
 */
export function CityTopSearches({ cityName, searches }: Props) {
  if (searches.length === 0) return null;

  return (
    <CitySection
      title={`Top Property Searches in ${cityName}`}
      variant="light"
      className="city-searches-section"
    >
      <div className="city-searches">
        {searches.map((search, index) => (
          <Link
            key={`${search.label}-${index}`}
            href={buildSearchHref(search.filters)}
            className="city-searches__link"
          >
            {search.label}
          </Link>
        ))}
      </div>
    </CitySection>
  );
}
