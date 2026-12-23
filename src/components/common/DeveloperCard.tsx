"use client";

import Link from "next/link";
import type { Developer } from "@/models/developer";
import { getDeveloperLogo, getDeveloperInitials } from "@/lib/developerLogo";

interface Props {
  developer: Developer;
  cityName?: string;
}

export function DeveloperCard({ developer, cityName }: Props) {
  const logo = getDeveloperLogo(developer.name, developer.logo);
  const projectCount = developer.publishedProjectsCount ?? developer.projectCount ?? 0;

  return (
    <article className="city-locality-card">
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={logo}
          alt={developer.name}
          className="city-locality-card__image"
          style={{ objectFit: "contain", background: "#fff", padding: 16 }}
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
      ) : (
        <div
          className="city-locality-card__image"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#F8FFFB",
            font: '600 48px/1 "Hanken Grotesk", system-ui, sans-serif',
            color: "#124446",
          }}
        >
          {getDeveloperInitials(developer.name)}
        </div>
      )}

      <div className="city-locality-card__body">
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h3 className="city-locality-card__title">{developer.name}</h3>
          <span className="city-locality-card__meta">
            {developer.headquarters || (cityName ? cityName : "Developer")}
          </span>
          {developer.minPrice && developer.minPrice !== "Price On Request" && (
            <span className="city-locality-card__chip">{developer.minPrice} onwards</span>
          )}
          <div className="city-locality-card__divider" />
          <div className="city-locality-card__facts">
            <span>{projectCount} {projectCount === 1 ? "Project" : "Projects"}</span>
            <span>
              {Array.isArray(developer.citiesActive) && developer.citiesActive.length > 0
                ? `${developer.citiesActive.length} ${developer.citiesActive.length === 1 ? "City" : "Cities"}`
                : ""}
            </span>
          </div>
        </div>

        <div className="city-locality-card__actions">
          <Link
            href={`/developers/${developer.slug}`}
            className="city-locality-card__btn city-locality-card__btn--primary"
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}