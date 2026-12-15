/**
 * Build a Search Page URL from the existing filter contract
 * (see src/app/search/page.tsx and the public project search API).
 */

export type SearchFilterParams = Record<string, string | number | boolean | null | undefined>;

export function buildSearchHref(
  filters: SearchFilterParams | Record<string, string | undefined>
): string {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    const text = String(value).trim();
    if (!text || text === "All") return;
    params.set(key, text);
  });

  const query = params.toString();
  return query ? `/search?${query}` : "/search";
}
