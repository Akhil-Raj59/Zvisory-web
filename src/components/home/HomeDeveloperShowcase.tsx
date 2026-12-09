"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Developer } from "@/models/developer";
import { useSelectedCity } from "@/hooks/useSelectedCity";
import { ZvisoryLoader } from "@/components/common/ZvisoryLoader";

const HK = '"Hanken Grotesk", system-ui, sans-serif';
const PJS = '"Plus Jakarta Sans", sans-serif';

const DEFAULT_DEVELOPERS: { name: string; slug: string; logo?: string }[] = [
  {
    name: "Prestige Group",
    slug: "prestige-group",
    logo: "/figma-assets/Top developers/eagle_and_circle_(Prestige).png",
  },
  {
    name: "Godrej Properties",
    slug: "godrej-properties",
    logo: "/figma-assets/Top developers/godrej-properties-seeklogo.png",
  },
  {
    name: "Birla Estates",
    slug: "birla-estates",
    logo: "/figma-assets/Top developers/Birla.svg",
  },
  {
    name: "DLF",
    slug: "dlf",
  },
  {
    name: "Sobha",
    slug: "sobha",
  },
  {
    name: "Oberoi Realty",
    slug: "oberoi-realty",
  },
  {
    name: "Brigade Group",
    slug: "brigade-group",
  },
  {
    name: "Lodha",
    slug: "lodha",
  },
];

interface HomeDeveloperShowcaseProps {
  developers?: Developer[];
}

export function HomeDeveloperShowcase({ developers = [] }: HomeDeveloperShowcaseProps) {
  const { selectedCity, loading: cityLoading } = useSelectedCity();
  const [startIndex, setStartIndex] = useState(0);
  const [lastCity, setLastCity] = useState(selectedCity);
  if (selectedCity !== lastCity) {
    setLastCity(selectedCity);
    setStartIndex(0);
  }
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const fullList = useMemo(
    () =>
      developers.length >= 4
        ? developers.map((d) => ({
            name: d.name,
            slug: d.slug || d.name.toLowerCase().replace(/\s+/g, "-"),
            logo: d.logo,
            citiesActive: d.citiesActive || [],
            projectCount: d.publishedProjectsCount || d.projectCount || 10,
            minPrice: d.minPrice || "1.5 Cr onwards",
          }))
        : DEFAULT_DEVELOPERS.map((d) => ({
            ...d,
            citiesActive: [] as string[],
            projectCount: 8,
            minPrice: "1.5 Cr onwards",
          })),
    [developers]
  );

  const devList = useMemo(() => {
    if (!selectedCity) return fullList;
    const target = selectedCity.toLowerCase();
    const matched = fullList.filter((d) =>
      d.citiesActive.some((c) => c.toLowerCase() === target)
    );
    return matched.length > 0 ? matched : fullList;
  }, [fullList, selectedCity]);

  const totalDevs = devList.length;
  // Display up to 5 cards visible at a time on desktop
  const VISIBLE_COUNT = Math.min(5, totalDevs);
  const maxIndex = Math.max(0, totalDevs - VISIBLE_COUNT);
  const safeStartIndex = Math.min(startIndex, maxIndex);

  function handlePrev() {
    setHoveredIdx(null);
    setStartIndex((prev) => (prev > 0 ? prev - 1 : maxIndex));
  }

  function handleNext() {
    setHoveredIdx(null);
    setStartIndex((prev) => (prev < maxIndex ? prev + 1 : 0));
  }

  function handleTouchStart(e: React.TouchEvent) {
    setTouchStartX(e.touches[0].clientX);
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX;
    if (deltaX > 40) {
      handlePrev();
    } else if (deltaX < -40) {
      handleNext();
    }
    setTouchStartX(null);
  }

  const visibleDevs = devList.slice(safeStartIndex, safeStartIndex + VISIBLE_COUNT);
  // Wrap around if needed to always show VISIBLE_COUNT
  if (visibleDevs.length < VISIBLE_COUNT && totalDevs >= VISIBLE_COUNT) {
    visibleDevs.push(...devList.slice(0, VISIBLE_COUNT - visibleDevs.length));
  }

  return (
    <section
      style={{
        background: "#124446",
        padding: "64px 120px 72px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 56,
        boxSizing: "border-box",
        width: "100%",
        overflow: "hidden",
      }}
      className="devs-section"
    >
      <style>{`
        .devs-flip-card {
          width: 217px;
          height: 221px;
          perspective: 1200px;
          flex-shrink: 0;
          display: block;
          text-decoration: none;
          cursor: pointer;
        }

        .devs-flip-inner {
          position: relative;
          width: 100%;
          height: 100%;
          transform-style: preserve-3d;
          transition: transform 0.8s ease-in-out;
          border-radius: 8px;
          box-shadow: 0px 4px 4px rgba(0, 0, 0, 0.25);
        }

        .devs-flip-card:hover .devs-flip-inner,
        .devs-flip-card.is-hovered .devs-flip-inner {
          transform: rotateY(180deg);
        }

        .devs-flip-front,
        .devs-flip-back {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          box-sizing: border-box;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          overflow: hidden;
          border-radius: 8px;
          border: 0.5px solid #D3A479;
          padding: 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        .devs-flip-front {
          background: #FFFFFF;
          transform: rotateY(0deg);
        }

        .devs-flip-back {
          background: #FFFFFF;
          transform: rotateY(180deg);
          justify-content: space-between;
          padding: 14px 12px;
        }

        .devs-row {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .devs-row::-webkit-scrollbar {
          display: none;
        }

        @media (prefers-reduced-motion: reduce) {
          .devs-flip-inner {
            transition: none;
          }
        }

        @media (min-width: 1024px) and (max-width: 1440px) {
          .devs-section { padding: 56px 40px 64px !important; }
        }
      `}</style>

      {/* Heading */}
      <h2
        className="devs-heading"
        style={{
          margin: 0,
          font: `600 32px/40px ${PJS}`,
          color: "#F8FFFB",
          textAlign: "center",
          whiteSpace: "pre-wrap",
        }}
      >
        Our Top Developers
      </h2>

      {/* Carousel with Touch Support */}
      <div
        className="devs-carousel"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        style={{
          width: "100%",
          maxWidth: 1581,
          display: "flex",
          alignItems: "center",
          gap: 24,
          padding: "8px 0",
          justifyContent: "center",
        }}
      >
        {/* Left Arrow Button */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous developers"
          style={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            border: "1.5px solid #D3A479",
            background: "transparent",
            color: "#D3A479",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            flexShrink: 0,
            fontSize: 18,
            transition: "all 0.2s ease",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = "rgba(211,164,121,0.15)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = "transparent";
          }}
        >
          ←
        </button>

        {/* Developer Tiles Row */}
        <div
          className="devs-row"
          style={{
            display: "flex",
            gap: 24,
            justifyContent: "center",
            alignItems: "center",
            flex: 1,
            padding: "12px 0",
            overflow: "hidden",
          }}
        >
          {cityLoading && developers.length === 0 ? (
            <ZvisoryLoader variant="inline" minHeight={200} message="Loading developers..." />
          ) : (
          visibleDevs.map((dev, idx) => {
            const isHovered = hoveredIdx === idx;
            return (
              <Link
                key={`${dev.slug}-${idx}`}
                href={`/developers/${dev.slug}`}
                className={`devs-flip-card${isHovered ? " is-hovered" : ""}`}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                <div className="devs-flip-inner">
                  {/* FRONT - Backend Logo Card */}
                  <div className="devs-flip-front">
                    <div
                      className="devs-front-logo-wrap"
                      style={{
                        width: "100%",
                        height: 120,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxSizing: "border-box",
                      }}
                    >
                      {dev.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={dev.logo}
                          alt={dev.name}
                          style={{
                            maxWidth: 175,
                            maxHeight: 105,
                            width: "auto",
                            height: "auto",
                            objectFit: "contain",
                            display: "block",
                          }}
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = "none";
                          }}
                        />
                      ) : (
                        <span
                          style={{
                            font: `600 18px/23px ${HK}`,
                            color: "#124446",
                            textAlign: "center",
                          }}
                        >
                          {dev.name}
                        </span>
                      )}
                    </div>

                    <span
                      className={`devs-front-name${dev.logo ? " has-logo" : ""}`}
                      style={{
                        font: `600 16px/21px ${HK}`,
                        color: "#124446",
                        textAlign: "center",
                        marginTop: 10,
                        maxWidth: 190,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {dev.name}
                    </span>
                  </div>

                  {/* BACK - Backend Details Card */}
                  <div className="devs-flip-back">
                    <div
                      style={{
                        width: "100%",
                        height: 54,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        borderBottom: "1px solid rgba(211, 164, 121, 0.45)",
                        paddingBottom: 8,
                        boxSizing: "border-box",
                      }}
                    >
                      {dev.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={dev.logo}
                          alt={`${dev.name} logo`}
                          style={{
                            maxWidth: 130,
                            maxHeight: 42,
                            width: "auto",
                            height: "auto",
                            objectFit: "contain",
                            display: "block",
                          }}
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = "none";
                          }}
                        />
                      ) : (
                        <span
                          style={{
                            font: `600 15px/20px ${HK}`,
                            color: "#124446",
                            textAlign: "center",
                          }}
                        >
                          {dev.name}
                        </span>
                      )}
                    </div>

                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 4,
                        width: "100%",
                      }}
                    >
                      <span
                        style={{
                          font: `600 16px/21px ${HK}`,
                          color: "#124446",
                          textAlign: "center",
                          maxWidth: 190,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {dev.name}
                      </span>
                      <span
                        style={{
                          font: `500 13px/18px ${HK}`,
                          color: "#557173",
                          textAlign: "center",
                        }}
                      >
                        {dev.projectCount} Projects
                      </span>
                      <span
                        style={{
                          font: `500 12px/16px ${HK}`,
                          color: "#124446",
                          textAlign: "center",
                        }}
                      >
                        {dev.minPrice}
                      </span>
                    </div>

                    <span
                      style={{
                        font: `600 13px/18px ${HK}`,
                        color: "#124446",
                        background: "rgba(211, 164, 121, 0.22)",
                        border: "0.5px solid #D3A479",
                        borderRadius: 999,
                        padding: "4px 12px",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      View →
                    </span>
                  </div>
                </div>
              </Link>
            );
          })
          )}
        </div>

        {/* Right Arrow Button */}
        <button
          type="button"
          onClick={handleNext}
          aria-label="Next developers"
          style={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            border: "1.5px solid #D3A479",
            background: "transparent",
            color: "#D3A479",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            flexShrink: 0,
            fontSize: 18,
            transition: "all 0.2s ease",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = "rgba(211,164,121,0.15)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = "transparent";
          }}
        >
          →
        </button>
      </div>
    </section>
  );
}