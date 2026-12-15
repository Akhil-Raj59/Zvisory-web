import type { CityPageCity } from "@/models/cityOverview";

interface Props {
  city: CityPageCity;
}

/**
 * City introduction + the three dynamic statistics. All three values come from
 * the single overview aggregation, never from the frontend dataset.
 */
export function CityIntro({ city }: Props) {
  return (
    <section className="city-intro">
      <h1 className="city-intro__title">Luxury Properties in {city.name}</h1>
      {city.description && <p className="city-intro__description">{city.description}</p>}

      <div className="city-stats">
        <div className="city-stat">
          <span className="city-stat__value">{city.startingPrice || "Price on request"}</span>
          <span className="city-stat__label">Starting Price</span>
        </div>
        <div className="city-stat">
          <span className="city-stat__value">{city.projectCount}</span>
          <span className="city-stat__label">Projects</span>
        </div>
        <div className="city-stat">
          <span className="city-stat__value">{city.developerCount}</span>
          <span className="city-stat__label">Developers</span>
        </div>
      </div>
    </section>
  );
}
