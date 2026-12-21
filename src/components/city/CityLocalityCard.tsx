"use client";

import { useState } from "react";
import Link from "next/link";
import type { CityLocalityItem } from "@/models/cityOverview";
import { buildSearchHref } from "@/lib/searchParams";
import { ContactModal, type ContactModalProjectContext } from "@/components/layout/ContactModal";
import { formatProjectCount } from "./CitySectionShell";

interface Props {
  cityName: string;
  location: CityLocalityItem;
}

const PLACEHOLDER_IMAGE = "/figma-assets/city/project-image.png";

/**
 * Section 2 card. "View Details" opens the existing Search Page filtered by
 * the locality; "Submit Enquiry" reuses the shared enquiry modal.
 */
export function CityLocalityCard({ cityName, location }: Props) {
  const [enquiry, setEnquiry] = useState<ContactModalProjectContext | null>(null);

  return (
    <>
      <article className="city-locality-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={location.image || PLACEHOLDER_IMAGE}
          alt={`${location.name}, ${cityName}`}
          className="city-locality-card__image"
        />

        <div className="city-locality-card__body">
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <h3 className="city-locality-card__title">{location.name}</h3>
            <span className="city-locality-card__meta">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/figma-assets/city/map-pin-2.svg" alt="" />
              {cityName}
            </span>
            {location.startingPrice && (
              <span className="city-locality-card__chip">{location.startingPrice} onwards</span>
            )}
            <div className="city-locality-card__divider" />
            <div className="city-locality-card__facts">
              <span>{formatProjectCount(location.projectCount)}</span>
              <span>{location.unitSizes || ""}</span>
            </div>
          </div>

          <div className="city-locality-card__actions">
            <Link
              href={buildSearchHref({ city: cityName, locality: location.slug || location.name })}
              className="city-locality-card__btn city-locality-card__btn--primary"
            >
              View Details
            </Link>
            <button
              type="button"
              className="city-locality-card__btn city-locality-card__btn--outline"
              onClick={() =>
                setEnquiry({
                  city: cityName,
                  formType: "city_location_enquiry",
                  formLocation: "city_page_location",
                  projectName: `${location.name}, ${cityName}`,
                })
              }
            >
              Submit Enquiry
            </button>
          </div>
        </div>
      </article>

      {enquiry && <ContactModal projectContext={enquiry} onClose={() => setEnquiry(null)} />}
    </>
  );
}
