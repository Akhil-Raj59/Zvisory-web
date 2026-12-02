import type { Metadata } from "next";
import { siteConfig } from "@/config/site.config";
import type {
  Project,
  ProjectAmenity,
  ProjectDocument,
  ProjectFAQ,
  FloorPlanItem,
  LocationAdvantageCategory,
  ProjectHighlight,
} from "@/models/project";

export interface PropertyDetailsViewModel {
  id: string;
  slug: string;
  title: string;
  developer: string;
  city: string;
  microMarket: string;
  address: string;
  startingPrice: string;
  priceRaw: number;
  priceMaxNumeric: number | null;
  launchStatus: string;
  reraNumber: string;
  reraUrl: string;
  landArea: string;
  totalUnits: string;
  carpetArea: string;
  configuration: string;
  paymentPlan: string;
  possession: string;
  propertyType: string;
  galleryImages: string[];
  overviewDescription: string;
  overviewHighlights: ProjectHighlight[];
  floorPlans: FloorPlanItem[];
  documents: ProjectDocument[];
  locationCategories: LocationAdvantageCategory[];
  locationMapUrl: string;
  amenities: ProjectAmenity[];
  vrTourUrl: string;
  vrPreviewImage: string;
  faqs: ProjectFAQ[];
  contactPhone: string;
  contactEmail: string;
  cityProjectCount: number;
  nearbyProjects: NearbyComparisonItem[];
  similarProjects: Project[];
}

export interface NearbyComparisonItem {
  slug: string;
  title: string;
  image: string;
  propertyType: string;
  configuration: string;
  area: string;
  possession: string;
  amenities: string;
}

export function formatInrPrice(amount: number): string {
  if (!amount || amount <= 0) return "";
  if (amount >= 10000000) {
    const cr = (amount / 10000000).toFixed(2).replace(/\.00$/, "");
    return `₹ ${cr} Cr`;
  }
  if (amount >= 100000) {
    const lac = (amount / 100000).toFixed(2).replace(/\.00$/, "");
    return `₹ ${lac} L`;
  }
  return `₹ ${amount.toLocaleString("en-IN")}`;
}

export function mapProjectToViewModel(
  project: Project,
  similar: Project[],
  cityProjectCount = 0
): PropertyDetailsViewModel {
  const galleryRaw = [
    ...(Array.isArray(project.gallery?.images) ? project.gallery.images : []),
    project.bannerUrl,
    project.cardBanner,
    project.image,
  ].filter((src): src is string => Boolean(src && src.trim().length > 0));

  const galleryImages = Array.from(new Set(galleryRaw));

  let formattedPrice = project.startingPrice || "Price On Request";
  if (
    project.priceRaw > 0 &&
    project.priceMaxNumeric &&
    project.priceMaxNumeric > project.priceRaw
  ) {
    const minStr = formatInrPrice(project.priceRaw);
    const maxStr = formatInrPrice(project.priceMaxNumeric).replace(/^₹\s*/, "");
    formattedPrice = `${minStr}- ${maxStr}`;
  }

  const rawHighlights = project.overview?.highlights || [];
  const overviewHighlights: ProjectHighlight[] =
    rawHighlights.length > 0
      ? rawHighlights.slice(0, 4)
      : (project.detailSpecs || []).slice(0, 4).map((s) => ({
          label: s.label,
        }));

  const nearbyProjects: NearbyComparisonItem[] = similar.slice(0, 3).map((s) => {
    const amenityNames = (s.amenities?.items || [])
      .slice(0, 3)
      .map((a) => a.name)
      .filter(Boolean);

    return {
      slug: s.slug,
      title: s.title,
      image: s.image || s.cardBanner || s.bannerUrl || "",
      propertyType: s.propertyType || "",
      configuration: Array.isArray(s.unitType) && s.unitType.length > 0 ? s.unitType.join(", ") : "",
      area: s.unitSizes || "",
      possession: s.possession || s.status || "",
      amenities: amenityNames.join(", "),
    };
  });

  return {
    id: project._id || project.id || project.slug,
    slug: project.slug,
    title: project.title,
    developer: project.developer,
    city: project.city,
    microMarket: project.microMarket || "",
    address: project.location || (project.microMarket ? `${project.microMarket}, ${project.city}` : project.city),
    startingPrice: formattedPrice,
    priceRaw: project.priceRaw || 0,
    priceMaxNumeric: project.priceMaxNumeric ?? null,
    launchStatus: project.status || "",
    reraNumber: project.reraNumber || "",
    reraUrl: project.reraUrl || "",
    landArea: project.landArea || "",
    totalUnits: project.totalUnits || "",
    carpetArea: project.unitSizes || "",
    configuration: Array.isArray(project.unitType) ? project.unitType.join(", ") : "",
    paymentPlan: project.paymentPlan || "",
    possession: project.possession || "",
    propertyType: project.propertyType || "",
    galleryImages,
    overviewDescription: project.overview?.description || "",
    overviewHighlights,
    floorPlans: project.floorPlans?.plans || [],
    documents: project.documents || [],
    locationCategories: project.locationAdvantages?.categories || [],
    locationMapUrl: project.contact?.locationMapUrl || "",
    amenities: project.amenities?.items || [],
    vrTourUrl: project.vrTourUrl || "",
    vrPreviewImage: project.vrPreviewImage || "",
    faqs: project.faqs || [],
    contactPhone: project.contact?.phone || "",
    contactEmail: project.contact?.email || "",
    cityProjectCount,
    nearbyProjects,
    similarProjects: similar,
  };
}

export function buildPropertyMetadata(project: Project | null): Metadata {
  if (!project || (project.statusVisibility && project.statusVisibility !== "published")) {
    return {
      title: "Property Not Found | Zvisory",
      robots: { index: false, follow: false },
    };
  }

  const title =
    project.seo?.title ||
    project.seo?.ogTitle ||
    `${project.title} by ${project.developer} in ${project.city} | Zvisory`;
  const description =
    project.seo?.description ||
    project.seo?.ogDescription ||
    project.overview?.description ||
    `Explore ${project.title} luxury residential development by ${project.developer} in ${project.location || project.city}. Pricing, floor plans, and amenities.`;
  const ogImage =
    project.seo?.ogImage ||
    project.cardBanner ||
    project.bannerUrl ||
    project.image ||
    siteConfig.ogImage;

  return {
    title,
    description,
    keywords: project.seo?.keywords || project.keywords?.join(", "),
    alternates: { canonical: `/properties/${project.slug}` },
    openGraph: {
      title: project.seo?.ogTitle || title,
      description: project.seo?.ogDescription || description,
      url: `${siteConfig.url}/properties/${project.slug}`,
      images: ogImage ? [{ url: ogImage }] : [],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: project.seo?.ogTitle || title,
      description: project.seo?.ogDescription || description,
      images: ogImage ? [ogImage] : [],
    },
  };
}

export function buildPropertyJsonLd(project: Project) {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: project.title,
    description: project.overview?.description || project.title,
    url: `${siteConfig.url}/properties/${project.slug}`,
    image: project.image,
    address: {
      "@type": "PostalAddress",
      addressLocality: project.city,
      addressRegion: project.microMarket || undefined,
      addressCountry: "IN",
    },
    ...(project.priceRaw > 0 && {
      offers: {
        "@type": "Offer",
        price: project.priceRaw,
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
      },
    }),
  };
}
