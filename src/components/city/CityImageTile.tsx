import Link from "next/link";
import { buildSearchHref, type SearchFilterParams } from "@/lib/searchParams";

interface Props {
  label: string;
  count: number;
  minPrice?: string;
  note?: string;
  filters: SearchFilterParams;
}

/**
 * Shared Figma image tile used by the Status, Type and Price Range sections.
 * The three lines always show real counts / prices from the city aggregates.
 */
export function CityImageTile({ label, count, minPrice, note, filters }: Props) {
  return (
    <Link href={buildSearchHref(filters)} className="city-tile">
      <span className="city-tile__title">{label}</span>
      <span className="city-tile__line">{count} {count === 1 ? "Project" : "Projects"}</span>
      {minPrice ? (
        <span className="city-tile__line">From {minPrice}</span>
      ) : note ? (
        <span className="city-tile__line">{note}</span>
      ) : null}
      <span className="city-tile__line">View projects</span>
    </Link>
  );
}
