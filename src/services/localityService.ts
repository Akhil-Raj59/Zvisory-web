import { backendApi } from '@/lib/api';
import { Locality } from '@/models/locality';

export function mapDbLocality(doc: any): Locality {
  const cityId = typeof doc.cityId === 'object' && doc.cityId ? doc.cityId._id : doc.cityId || doc.city?._id || doc.city || '';
  const cityName = doc.cityName ?? doc.cityId?.name ?? doc.city?.name ?? '';
  const citySlug = doc.citySlug ?? doc.cityId?.slug ?? doc.city?.slug ?? '';
  return {
    _id: doc._id,
    id: doc.slug || '',
    name: doc.name || '',
    slug: doc.slug || '',
    cityId: String(cityId),
    cityName,
    citySlug,
    isFeatured: Boolean(doc.isFeatured),
    displayOrder: Number(doc.displayOrder) || 0,
    isActive: doc.isActive !== false,
    image: doc.image || '',
    shortDescription: doc.shortDescription || '',
    projectCount: Number(doc.projectCount) || 0,
    startingPrice: doc.startingPrice || '',
    unitSizes: doc.unitSizes || '',
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export const localityService = {
  /** Featured / active localities for the homepage and filter dropdowns. */
  async getPublicLocalities(params: { featured?: boolean; city?: string; includeInactive?: boolean } = {}): Promise<Locality[]> {
    try {
      const res = await backendApi.getPublicLocalities(params);
      if (res?.success && Array.isArray(res.data)) {
        return res.data.map(mapDbLocality);
      }
    } catch (err) {
      console.error('localityService.getPublicLocalities error:', err instanceof Error ? err.message : err);
    }
    return [];
  },
};
