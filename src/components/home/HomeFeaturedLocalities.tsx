import Link from "next/link";
import type { Locality } from "@/models/locality";
import { buildSearchHref } from "@/lib/searchParams";

interface Props {
  localities: Locality[];
}

const FALLBACK_IMAGE = "/figma-assets/city/project-image.png";

export function HomeFeaturedLocalities({ localities }: Props) {
  if (!localities || localities.length === 0) return null;

  return (
    <section className="home-localities-section" aria-labelledby="home-localities-heading">
      <style>{`
        .home-localities-section {
          background: #F8FFFB;
          padding: 56px 120px 64px;
          display: flex;
          flex-direction: column;
          gap: 32px;
          box-sizing: border-box;
          width: 100%;
        }
        .home-localities-heading {
          margin: 0;
          font: 600 32px/40px "Plus Jakarta Sans", sans-serif;
          color: #124446;
          text-align: center;
        }
        .home-localities-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 24px;
          width: 100%;
          max-width: 1581px;
          margin: 0 auto;
        }
        .home-locality-card {
          background: #FFFFFF;
          border: 1px solid rgba(211, 164, 121, 0.55);
          border-radius: 12px;
          overflow: hidden;
          text-decoration: none;
          display: flex;
          flex-direction: column;
          transition: transform 180ms ease, box-shadow 180ms ease;
          box-shadow: 0 4px 14px rgba(18, 68, 70, 0.06);
        }
        .home-locality-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 24px rgba(18, 68, 70, 0.12);
        }
        .home-locality-card__image {
          width: 100%;
          height: 150px;
          object-fit: cover;
          background: #E6FFF1;
          display: block;
        }
        .home-locality-card__body {
          padding: 16px 18px 18px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .home-locality-card__name {
          margin: 0;
          font: 600 18px/24px "Hanken Grotesk", system-ui, sans-serif;
          color: #124446;
        }
        .home-locality-card__city {
          font: 500 13px/18px "Hanken Grotesk", system-ui, sans-serif;
          color: #557173;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .home-locality-card__cta {
          margin-top: 8px;
          font: 600 13px/18px "Hanken Grotesk", system-ui, sans-serif;
          color: #124446;
        }
        @media (min-width: 1024px) and (max-width: 1440px) {
          .home-localities-section { padding: 48px 40px 56px; }
        }
        @media (max-width: 640px) {
          .home-localities-section { padding: 40px 20px 48px; }
          .home-localities-heading { font-size: 26px; line-height: 32px; }
        }
      `}</style>

      <h2 id="home-localities-heading" className="home-localities-heading">
        Top Localities
      </h2>

      <div className="home-localities-grid">
        {localities.map((locality) => (
          <Link
            key={locality._id || `${locality.citySlug}-${locality.slug}`}
            href={buildSearchHref({
              city: locality.cityName || locality.citySlug,
              locality: locality.slug || locality.name,
            })}
            className="home-locality-card"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={locality.image || FALLBACK_IMAGE}
              alt={`${locality.name}, ${locality.cityName || ""}`}
              className="home-locality-card__image"
            />
            <div className="home-locality-card__body">
              <h3 className="home-locality-card__name">{locality.name}</h3>
              <span className="home-locality-card__city">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/figma-assets/city/map-pin-2.svg" alt="" width={14} height={14} />
                {locality.cityName}
                {typeof locality.projectCount === "number" && locality.projectCount > 0
                  ? ` · ${locality.projectCount} Projects`
                  : ""}
              </span>
              <span className="home-locality-card__cta">View Projects →</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
