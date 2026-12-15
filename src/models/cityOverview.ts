import type { City } from "./city";
import type { Developer } from "./developer";
import type { Project } from "./project";

/**
 * City Page aggregation payload (GET /api/v1/cities/:slug/overview).
 * Seven sections are served by one request.
 */

export interface CityPageCity extends City {
  projectCount: number;
  developerCount: number;
  microMarketCount: number;
}

export interface CityCountItem {
  label: string;
  projectCount: number;
  /** Lowest starting price in this category, already formatted (e.g. "₹2.40 Cr*"). */
  minPrice?: string;
}

export interface CityMicroMarketItem {
  name: string;
  projectCount: number;
  startingPrice?: string;
  unitSizes?: string;
}

export interface CityPriceRangeItem {
  label: string;
  min: number | null;
  max: number | null;
  projectCount: number;
}

/** Query parameters understood by the existing Search Page. */
export interface CitySearchFilters {
  [key: string]: string | number | undefined;
  city?: string;
  q?: string;
  status?: string;
  propertyType?: string;
  budget?: string;
  minPrice?: number;
  maxPrice?: number;
}

export interface CityTopSearch {
  label: string;
  filters: CitySearchFilters;
}

export interface CityOverview {
  city: CityPageCity;
  featuredProjects: Project[];
  projectsByLocation: CityMicroMarketItem[];
  projectsByStatus: CityCountItem[];
  projectsByType: CityCountItem[];
  projectsByPriceRange: CityPriceRangeItem[];
  featuredDevelopers: Developer[];
  topSearches: CityTopSearch[];
}

export interface CityOverviewResult {
  overview: CityOverview | null;
  error: string | null;
}
