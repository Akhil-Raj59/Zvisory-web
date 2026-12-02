"use client";

import { useState } from "react";

interface HeroGalleryProps {
  title: string;
  images: string[];
}

const FALLBACK_IMG = "/figma-assets/Browse City/Project image.avif";

export function HeroGallery({ title, images }: HeroGalleryProps) {
  const list = images.length > 0 ? images : [FALLBACK_IMG];
  const [activeIdx, setActiveIdx] = useState(0);
  const [imgErrors, setImgErrors] = useState<Record<number, boolean>>({});

  const handlePrev = () => setActiveIdx((p) => (p === 0 ? list.length - 1 : p - 1));
  const handleNext = () => setActiveIdx((p) => (p === list.length - 1 ? 0 : p + 1));

  // Show up to 4 thumbs on mobile scroller (3 on desktop via CSS)
  const thumbCount = Math.min(4, Math.max(3, list.length));
  const thumbIndices = Array.from({ length: thumbCount }, (_, i) => i % list.length);
  const mainSrc = imgErrors[activeIdx] ? FALLBACK_IMG : list[activeIdx];

  return (
    <div
      className="pd-hero-gallery"
      style={{
        width: 572,
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        gap: 28,
        alignItems: "center",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={mainSrc}
        alt={title}
        className="pd-hero-main-img"
        style={{
          width: "100%",
          aspectRatio: "960 / 540",
          borderRadius: "var(--radius-card, 8px)",
          objectFit: "cover",
          display: "block",
        }}
        onError={() => setImgErrors((p) => ({ ...p, [activeIdx]: true }))}
      />

      <div className="pd-hero-thumbs no-scrollbar" style={{ display: "flex", gap: 28, width: "100%" }}>
        {thumbIndices.map((idx, pos) => {
          const isActive = idx === activeIdx;
          return (
            <button
              key={`${idx}-${pos}`}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-label={`View image ${idx + 1}`}
              className={`pd-hero-thumb ${pos === 3 ? "pd-hero-thumb-extra" : ""} ${
                isActive ? "pd-hero-thumb--active" : ""
              }`}
              style={{
                flex: 1,
                padding: 0,
                border: "none",
                borderRadius: "var(--radius-chip, 4px)",
                overflow: "hidden",
                cursor: "pointer",
                background: "transparent",
                position: "relative",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imgErrors[idx] ? FALLBACK_IMG : list[idx]}
                alt={`${title} thumbnail ${idx + 1}`}
                style={{
                  width: "100%",
                  aspectRatio: "960 / 540",
                  objectFit: "cover",
                  display: "block",
                }}
                onError={() => setImgErrors((p) => ({ ...p, [idx]: true }))}
              />
            </button>
          );
        })}
      </div>

      <div
        className="pd-hero-arrows"
        style={{ display: "flex", gap: 17, alignItems: "center", justifyContent: "center" }}
      >
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous image"
          style={{
            width: 36,
            height: 36,
            padding: 0,
            border: "none",
            background: "transparent",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
            <circle cx="18" cy="18" r="13.5" stroke="#1E1E1E" strokeWidth="3" />
            <path d="M20 12.5L14.5 18L20 23.5M14.5 18H23" stroke="#1E1E1E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button
          type="button"
          onClick={handleNext}
          aria-label="Next image"
          style={{
            width: 36,
            height: 36,
            padding: 0,
            border: "none",
            background: "transparent",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
            <circle cx="18" cy="18" r="13.5" stroke="#1E1E1E" strokeWidth="3" />
            <path d="M16 12.5L21.5 18L16 23.5M21.5 18H13" stroke="#1E1E1E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}
