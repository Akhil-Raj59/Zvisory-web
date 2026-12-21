import { ApiError, backendApi } from '@/lib/api';
import { City, CitySEO } from '@/models/city';
import { Project } from '@/models/project';
import {
  CityCountItem,
  CityLocalityItem,
  CityOverview,
  CityOverviewResult,
  CityPageCity,
  CityPriceRangeItem,
  CityTopSearch,
} from '@/models/cityOverview';
import { mapDbProjectToClientProject } from './projectService';
import { mapDbDeveloperToClientDeveloper } from './developerService';

const FALLBACK_CITY_IMG = 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1600&q=80';

interface RawCityDoc {
  _id?: string;
  name?: string;
  slug?: string;
  state?: string;
  country?: string;
  image?: string;
  coverImage?: string;
  startingPrice?: string;
  shortDescription?: string;
  description?: string;
  highlights?: string[];
  gallery?: string[];
  seo?: CitySEO;
  status?: 'draft' | 'published' | 'archived';
  isFeatured?: boolean;
  projectCount?: number;
  publishedProjectsCount?: number;
  count?: number;
  createdAt?: string;
  updatedAt?: string;
}

interface RawCityOverview {
  city: RawCityDoc & {
    projectCount?: number;
    developerCount?: number;
    localityCount?: number;
  };
  featuredProjects?: unknown[];
  projectsByLocation?: CityLocalityItem[];
  projectsByStatus?: CityCountItem[];
  projectsByType?: CityCountItem[];
  projectsByPriceRange?: CityPriceRangeItem[];
  featuredDevelopers?: Record<string, unknown>[];
  topSearches?: CityTopSearch[];
}

export function mapDbCityToClientCity(doc: RawCityDoc): City {
  const slug = doc.slug || (doc.name || '').toLowerCase().replace(/\s+/g, '-');
  const img = doc.image || doc.coverImage || FALLBACK_CITY_IMG;

  return {
    _id: doc._id,
    id: slug,
    slug,
    name: doc.name || '',
    state: doc.state || '',
    country: doc.country || 'India',
    image: img,
    coverImage: doc.coverImage || img,
    startingPrice: doc.startingPrice || '₹1.5 Cr*',
    priceRange: doc.startingPrice || '₹1.5 Cr*',
    shortDescription: doc.shortDescription || '',
    description: doc.description || doc.shortDescription || `Explore verified luxury developments in ${doc.name}`,
    highlights: Array.isArray(doc.highlights) ? doc.highlights : [],
    gallery: Array.isArray(doc.gallery) ? doc.gallery : [],
    seo: doc.seo || {},
    status: doc.status || 'published',
    isFeatured: Boolean(doc.isFeatured),
    projectCount: doc.publishedProjectsCount ?? doc.projectCount ?? doc.count ?? 0,
    publishedProjectsCount: doc.publishedProjectsCount ?? doc.projectCount ?? doc.count ?? 0,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

function mapCityOverview(data: RawCityOverview): CityOverview {
  const city: CityPageCity = {
    ...mapDbCityToClientCity(data.city),
    projectCount: Number(data.city.projectCount) || 0,
    developerCount: Number(data.city.developerCount) || 0,
    localityCount: Number(data.city.localityCount) || 0,
  };

  return {
    city,
    featuredProjects: Array.isArray(data.featuredProjects)
      ? data.featuredProjects.map((doc) => mapDbProjectToClientProject(doc))
      : [],
    projectsByLocation: (Array.isArray(data.projectsByLocation) ? data.projectsByLocation : [])
      .filter((item) => item && item.name)
      .map((item) => ({
        _id: item._id || item.localityId,
        localityId: item.localityId || item._id,
        name: String(item.name),
        slug: item.slug || String(item.name).toLowerCase().replace(/\s+/g, '-'),
        projectCount: Number(item.projectCount) || 0,
        startingPrice: item.startingPrice ? String(item.startingPrice) : '',
        unitSizes: item.unitSizes ? String(item.unitSizes) : '',
        image: item.image || '',
        isFeatured: Boolean(item.isFeatured),
        displayOrder: Number(item.displayOrder) || 0,
      })),
    projectsByStatus: mapCountItems(data.projectsByStatus),
    projectsByType: mapCountItems(data.projectsByType),
    projectsByPriceRange: (
      Array.isArray(data.projectsByPriceRange) ? data.projectsByPriceRange : []
    ).map(
      (item): CityPriceRangeItem => ({
        label: String(item.label || ''),
        min: typeof item.min === 'number' ? item.min : null,
        max: typeof item.max === 'number' ? item.max : null,
        projectCount: Number(item.projectCount) || 0,
      })
    ),
    featuredDevelopers: Array.isArray(data.featuredDevelopers)
      ? data.featuredDevelopers.map((doc) => mapDbDeveloperToClientDeveloper(doc))
      : [],
    topSearches: (Array.isArray(data.topSearches) ? data.topSearches : [])
      .filter((item) => item && item.label && item.label.trim())
      .map((item) => ({ label: item.label, filters: item.filters || {} })),
  };
}

function mapCountItems(items: unknown): CityCountItem[] {
  if (!Array.isArray(items)) return [];
  return items
    .filter((item) => item && item.label)
    .map((item) => ({
      label: String(item.label),
      projectCount: Number(item.projectCount) || 0,
      minPrice: item.minPrice ? String(item.minPrice) : '',
    }));
}

export const cityService = {
  /**
   * Fetch all published cities with live project counts
   */
  async getAllCities(params: { search?: string; sort?: string; limit?: number } = {}): Promise<City[]> {
    try {
      const res = await backendApi.getPublicCities(params);
      if (res?.success && Array.isArray(res.data)) {
        return res.data.map(mapDbCityToClientCity);
      }
    } catch (err) {
      console.error('cityService.getAllCities error:', err instanceof Error ? err.message : err);
    }
    return [];
  },

  /**
   * Fetch a published city by slug
   */
  async getCityBySlug(slug: string): Promise<City | null> {
    try {
      const res = await backendApi.getCityBySlug(slug);
      if (res?.success && res.data) {
        return mapDbCityToClientCity(res.data);
      }
    } catch (err) {
      console.error(`cityService.getCityBySlug("${slug}") error:`, err instanceof Error ? err.message : err);
    }
    return null;
  },

  /**
   * Fetch published projects for a city
   */
  async getCityProjects(
    slug: string,
    params: { page?: number; limit?: number; sort?: string; propertyType?: string; category?: string } = {}
  ): Promise<{ city: { id: string; name: string; slug: string } | null; projects: Project[]; total: number; totalPages: number }> {
    try {
      const res = await backendApi.getCityProjects(slug, params);
      if (res?.success && Array.isArray(res.data)) {
        return {
          city: res.city || null,
          projects: res.data.map(mapDbProjectToClientProject),
          total: res.total || res.data.length,
          totalPages: res.totalPages || 1,
        };
      }
    } catch (err) {
      console.error(`cityService.getCityProjects("${slug}") error:`, err instanceof Error ? err.message : err);
    }
    return { city: null, projects: [], total: 0, totalPages: 1 };
  },

  /**
   * Fetch every City Page section in one request.
   * Returns { overview: null, error: null } when the city does not exist (404).
   */
  async getCityOverview(slug: string): Promise<CityOverviewResult> {
    try {
      const res = await backendApi.getCityOverview(slug);
      const data = res?.data as RawCityOverview | undefined;

      if (res?.success && data?.city) {
        return { overview: mapCityOverview(data), error: null };
      }

      return { overview: null, error: null };
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 404) {
        return { overview: null, error: null };
      }
      console.error(
        `cityService.getCityOverview("${slug}") error:`,
        err instanceof Error ? err.message : err
      );
      return {
        overview: null,
        error: 'City details are temporarily unavailable. Please try again.',
      };
    }
  },
};
