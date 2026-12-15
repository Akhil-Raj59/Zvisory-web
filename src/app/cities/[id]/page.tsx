import Link from "next/link";
import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import { cityService } from "@/services/cityService";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HomeHero } from "@/components/home/HomeHero";
import { siteConfig } from "@/config/site.config";
import { CityIntro } from "@/components/city/CityIntro";
import { CityFeaturedProjects } from "@/components/city/CityFeaturedProjects";
import { CityProjectsByLocation } from "@/components/city/CityProjectsByLocation";
import { CityProjectsByStatus } from "@/components/city/CityProjectsByStatus";
import { CityProjectsByType } from "@/components/city/CityProjectsByType";
import { CityProjectsByPriceRange } from "@/components/city/CityProjectsByPriceRange";
import { CityFeaturedDevelopers } from "@/components/city/CityFeaturedDevelopers";
import { CityTopSearches } from "@/components/city/CityTopSearches";
import "@/components/home/home-mobile.css";
import "@/components/city/CityPage.css";

interface Props {
  params: Promise<{ id: string }>;
}

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1600&q=80";

// React `cache` de-duplicates the overview request between generateMetadata
// and the page render of the same request. The backend call itself is the
// single data source for all seven sections.
const loadCityOverview = cache((slug: string) => cityService.getCityOverview(slug));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const { overview } = await loadCityOverview(id);
  const city = overview?.city;

  if (!city) {
    return {
      title: "City Not Found | Zvisory",
      description: "Explore luxury real estate developments across India with Zvisory.",
    };
  }

  const title = city.seo?.title || `Luxury Real Estate & Properties in ${city.name} | Zvisory`;
  const description =
    city.seo?.description ||
    city.description ||
    city.shortDescription ||
    `Explore ${city.projectCount} verified luxury residential projects in ${city.name}. Browse apartments, penthouses, and premium gated communities.`;
  const ogImage = city.seo?.ogImage || city.coverImage || city.image || FALLBACK_IMG;

  return {
    title,
    description,
    alternates: { canonical: `/cities/${id}` },
    openGraph: {
      title: city.seo?.ogTitle || title,
      description: city.seo?.ogDescription || description,
      url: `${siteConfig.url}/cities/${id}`,
      images: [{ url: ogImage }],
    },
    twitter: {
      card: "summary_large_image",
      title: city.seo?.ogTitle || title,
      description: city.seo?.ogDescription || description,
      images: [ogImage],
    },
  };
}

export default async function CityDetailsPage({ params }: Props) {
  const { id } = await params;
  const { overview, error } = await loadCityOverview(id);

  if (error) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8FFFB] text-[#124446] font-sans">
        <Header />
        <main className="flex-1 flex items-center justify-center px-4 py-24">
          <div className="max-w-md w-full text-center bg-white rounded-2xl border border-slate-200 p-8 space-y-4">
            <h1 className="text-lg font-bold text-[#124446]">City page is unavailable</h1>
            <p className="text-sm text-slate-600">{error}</p>
            <Link
              href="/cities"
              className="inline-block px-6 py-2.5 rounded-xl bg-[#124446] text-white text-xs font-bold"
            >
              Back to all cities
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!overview) {
    notFound();
  }

  const { city } = overview;
  const cityName = city.name;
  const cityImage = city.coverImage || city.image || FALLBACK_IMG;
  const hasProjects = city.projectCount > 0;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Place",
    name: cityName,
    description: city.description || city.shortDescription,
    image: cityImage,
    address: {
      "@type": "PostalAddress",
      addressLocality: cityName,
      addressRegion: city.state || undefined,
      addressCountry: city.country || "IN",
    },
  };

  return (
    <div className="home-page-shell min-h-screen flex flex-col bg-[#F8FFFB] text-[#124446] font-sans">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header />

      <main className="flex-1">
        {/* Existing shared Home Hero / Search section. On a city route the city
            dropdown navigates to the selected city's City Page. */}
        <HomeHero activeCity={cityName} navigateOnCitySelect />

        <div className="city-page">
          <CityIntro city={city} />

        {hasProjects ? (
          <>
            <CityFeaturedProjects
              cityName={cityName}
              projects={overview.featuredProjects}
              totalProjectCount={city.projectCount}
            />
            <CityProjectsByLocation cityName={cityName} microMarkets={overview.projectsByLocation} />
            <CityProjectsByStatus cityName={cityName} statuses={overview.projectsByStatus} />
            <CityProjectsByType cityName={cityName} propertyTypes={overview.projectsByType} />
            <CityProjectsByPriceRange cityName={cityName} priceRanges={overview.projectsByPriceRange} />
            <CityFeaturedDevelopers cityName={cityName} developers={overview.featuredDevelopers} />
            <CityTopSearches cityName={cityName} searches={overview.topSearches} />
          </>
        ) : (
          <div className="px-5 py-12 text-center">
            <p className="text-sm text-[#557173]">No published projects found for this city.</p>
              <Link
                href="/search"
                className="inline-block mt-4 px-6 py-2.5 rounded-xl bg-[#124446] text-white text-xs font-bold"
              >
                Browse All Properties
              </Link>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
