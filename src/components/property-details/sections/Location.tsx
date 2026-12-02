"use client";

import { useState } from "react";
import type { LocationAdvantageCategory } from "@/models/project";
import { SectionHeading } from "../shared/SectionHeading";

interface LocationProps {
  categories: LocationAdvantageCategory[];
  mapUrl: string;
  projectTitle: string;
  address: string;
}

const HK = 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif';

export function Location({ categories, mapUrl, projectTitle, address }: LocationProps) {
  const [activeIdx, setActiveIdx] = useState(0);

  if ((!categories || categories.length === 0) && !mapUrl) return null;

  const activeCategory = categories[activeIdx] || categories[0];
  const resolvedMapUrl =
    mapUrl ||
    (address
      ? `https://maps.google.com/maps?q=${encodeURIComponent(address)}&t=&z=13&ie=UTF8&iwloc=&output=embed`
      : "");

  return (
    <div
      className="pd-location"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 56,
        padding: "64px 0",
      }}
    >
      <SectionHeading>Location</SectionHeading>

      <div
        className="pd-location-card"
        style={{
          border: "1px solid var(--color-gold, #D3A479)",
          borderRadius: "var(--radius-lg, 12px)",
          padding: 16,
          display: "flex",
          flexWrap: "wrap",
          gap: 32,
          alignItems: "center",
          boxSizing: "border-box",
        }}
      >
        {/* Map Box: 342 x 342 */}
        <div
          className="pd-location-map"
          style={{
            flex: 1,
            aspectRatio: "1",
            minWidth: 320,
            minHeight: 320,
            maxWidth: 342,
            background: "var(--color-placeholder, #7CA8A4)",
            borderRadius: "var(--radius-lg, 12px)",
            overflow: "hidden",
          }}
        >
          {resolvedMapUrl && (
            <iframe
              src={resolvedMapUrl}
              title={`Map - ${projectTitle}`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              style={{ width: "100%", height: "100%", border: 0, display: "block" }}
            />
          )}
        </div>

        {/* Category Tabs + Proximity List */}
        {categories.length > 0 && (
          <div
            className="pd-location-side"
            style={{
              flex: 1,
              minWidth: 280,
              display: "flex",
              flexDirection: "column",
              gap: 40,
              justifyContent: "center",
            }}
          >
            <div
              className="pd-location-tabs no-scrollbar"
              style={{
                display: "flex",
                gap: 4,
                minHeight: 30,
                flexWrap: "wrap",
              }}
            >
              {categories.map((cat, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`pd-location-tab${isActive ? " is-active" : ""}`}
                    style={{
                      padding: "2px 12px",
                      height: 30,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: HK,
                      fontSize: 18,
                      fontWeight: 600,
                      color: isActive
                        ? "var(--color-secondary, #124446)"
                        : "var(--color-tertiary, #557173)",
                      border: "none",
                      borderBottom: isActive
                        ? "1px solid var(--color-gold, #D3A479)"
                        : "1px solid transparent",
                      background: "transparent",
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    {cat.category}
                  </button>
                );
              })}
            </div>

            {activeCategory && activeCategory.items.length > 0 && (
              <ul
                className="pd-location-list"
                style={{
                  margin: 0,
                  padding: 0,
                  display: "flex",
                  flexDirection: "column",
                  gap: 16,
                  fontFamily: HK,
                  fontSize: 16,
                  fontWeight: 400,
                  lineHeight: "21px",
                  color: "var(--color-secondary, #124446)",
                }}
              >
                {activeCategory.items.map((item, i) => (
                  <li key={i} style={{ listStyle: "disc", marginLeft: 24 }}>
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
