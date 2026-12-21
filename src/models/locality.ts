export interface Locality {
  _id?: string;
  id: string; // slug identifier (unique within a city)
  name: string;
  slug: string;
  cityId: string;
  cityName?: string;
  citySlug?: string;
  isFeatured?: boolean;
  displayOrder?: number;
  isActive?: boolean;
  image?: string;
  shortDescription?: string;
  projectCount?: number;
  startingPrice?: string;
  unitSizes?: string;
  createdAt?: string;
  updatedAt?: string;
}
