"use client";

import { useState } from "react";
import type { ProjectAmenity } from "@/models/project";
import { SectionHeading } from "../shared/SectionHeading";

interface AmenitiesProps {
  amenities: ProjectAmenity[];
}

const FALLBACK_AMENITY = "/property-details/images/Frame-255--acde07abe1.png";
const HK = 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif';

export function Amenities({ amenities }: AmenitiesProps) {
  const [imgErrors, setImgErrors] = useState<Record<number, boolean>>({});

  if (!amenities || amenities.length === 0) return null;

  return (
    <div
      className="pd-amenities"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 56,
      }}
    >
      <SectionHeading mobileLight>Amenities</SectionHeading>

      <div
        className="pd-amenities-card"
        style={{
          border: "1px solid var(--color-gold, #D3A479)",
          borderRadius: "var(--radius-card, 8px)",
          padding: 16,
          overflow: "clip",
          boxSizing: "border-box",
        }}
      >
        <div
          className="pd-amenities-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 212px)",
            justifyContent: "space-between",
            rowGap: 40,
            alignItems: "center",
          }}
        >
          {amenities.map((item, idx) => {
            const imgSrc = !item.image || imgErrors[idx] ? FALLBACK_AMENITY : item.image;
            return (
              <div
                key={idx}
                className="pd-amenity-tile"
                style={{
                  width: 212,
                  height: 212,
                  border: "1px solid var(--color-gold, #D3A479)",
                  borderRadius: "var(--radius-lg, 12px)",
                  position: "relative",
                  overflow: "hidden",
                  boxSizing: "border-box",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imgSrc}
                  alt={item.name}
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    borderRadius: "var(--radius-lg, 12px)",
                  }}
                  onError={() => setImgErrors((p) => ({ ...p, [idx]: true }))}
                />
                <div
                  className="pd-amenity-overlay"
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "var(--color-overlay, rgba(0, 0, 0, 0.36))",
                    borderRadius: "var(--radius-lg, 12px)",
                    padding: 10,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                  }}
                >
                  <span
                    className="pd-amenity-label"
                    style={{
                      fontFamily: HK,
                      fontSize: 16,
                      fontWeight: 600,
                      lineHeight: "21px",
                      color: "var(--color-primary, #F8FFFB)",
                    }}
                  >
                    {item.name}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
