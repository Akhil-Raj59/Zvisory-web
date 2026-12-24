export interface ProjectSuggestion {
  id: string;
  slug: string;
  title: string;
  developer: string;
  city: string;
  locality: string;
  location: string;
  startingPrice: string;
}

export interface CitySuggestion {
  id: string;
  slug: string;
  name: string;
  state: string;
}

export interface LocalitySuggestion {
  id: string;
  slug: string;
  name: string;
  cityName: string;
  citySlug: string;
}

export interface DeveloperSuggestion {
  id: string;
  slug: string;
  name: string;
  logo: string;
}

export interface SearchSuggestData {
  projects: ProjectSuggestion[];
  cities: CitySuggestion[];
  localities: LocalitySuggestion[];
  developers: DeveloperSuggestion[];
}

export interface SearchSuggestResponse {
  success: boolean;
  query: string;
  count: number;
  data: SearchSuggestData;
}

export type SearchSuggestionType = "project" | "city" | "locality" | "developer";

export type ProjectSearchSuggestion = ProjectSuggestion & { type: "project" };
export type CitySearchSuggestion = CitySuggestion & { type: "city" };
export type LocalitySearchSuggestion = LocalitySuggestion & { type: "locality" };
export type DeveloperSearchSuggestion = DeveloperSuggestion & { type: "developer" };

export type SearchSuggestion =
  | ProjectSearchSuggestion
  | CitySearchSuggestion
  | LocalitySearchSuggestion
  | DeveloperSearchSuggestion;
