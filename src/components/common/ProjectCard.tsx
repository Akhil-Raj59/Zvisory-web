"use client";

import Link from "next/link";
import type { Project } from "@/models/project";

const FALLBACK_PROJECT_IMG = "/figma-assets/Browse City/Project image.avif";
const HK = 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif';

interface ProjectCardProps {
  project: Project;
  isCompared: boolean;
  onToggleCompare: (slug: string) => void;
  onEnquire: (project: Project) => void;
  width?: number;
  shadow?: string;
}

function MapPinIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#557173"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0 }}
    >
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function CheckIcon() {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/figma-assets/Browse City/rera check.svg"
      alt="RERA"
      width={16}
      height={16}
      style={{ flexShrink: 0 }}
      onError={(e) => {
        e.currentTarget.style.display = "none";
      }}
    />
  );
}

export function ProjectCard({
  project,
  isCompared,
  onToggleCompare,
  onEnquire,
  width = 514,
  shadow = "0px 4px 24px rgba(0, 0, 0, 0.25)",
}: ProjectCardProps) {
  const imgSrc = project.image || project.cardBanner || project.bannerUrl || FALLBACK_PROJECT_IMG;
  const unitTypeText = Array.isArray(project.unitType)
    ? project.unitType.join(", ")
    : project.unitType || project.propertyType || "";

  const displayPrice = project.startingPrice
    ? project.startingPrice.startsWith("₹")
      ? project.startingPrice
      : `₹ ${project.startingPrice}`
    : "₹ On Request";

  return (
    <div
      className="project-card"
      style={{
        width,
        minWidth: Math.min(width, 480),
        flexShrink: 0,
        background: "var(--color-white, #FFFFFF)",
        borderRadius: "var(--radius-pcard, 20px)",
        boxShadow: shadow,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* Card image */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imgSrc}
        alt={project.title}
        className="project-card-img"
        style={{
          width: "100%",
          height: 306,
          borderRadius: "20px 20px 0 0",
          objectFit: "cover",
          display: "block",
        }}
        onError={(e) => {
          (e.target as HTMLImageElement).src = FALLBACK_PROJECT_IMG;
        }}
      />

      {/* Card body */}
      <div
        style={{
          padding: "0 16px 16px",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          boxSizing: "border-box",
        }}
      >
        {/* Block A */}
        <div style={{ display: "flex", flexDirection: "column", gap: 4, paddingTop: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span
              style={{
                font: `600 20px/26px ${HK}`,
                color: "var(--color-secondary, #124446)",
                maxWidth: "70%",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {project.title}
            </span>
            <span
              style={{
                display: "flex",
                gap: 5,
                alignItems: "center",
                font: `400 11px/14px ${HK}`,
                color: "var(--color-secondary, #124446)",
                flexShrink: 0,
              }}
            >
              <CheckIcon />
              {project.reraNumber ? "RERA" : "Verified"}
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              font: `400 12px/16px ${HK}`,
              color: "var(--color-tertiary, #557173)",
            }}
          >
            <MapPinIcon size={14} />
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {`By ${project.developer || "Verified Developer"}`}
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              font: `400 12px/16px ${HK}`,
              color: "var(--color-tertiary, #557173)",
            }}
          >
            <MapPinIcon size={14} />
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {project.location || (project.microMarket ? `${project.microMarket}, ${project.city}` : project.city)}
            </span>
          </div>
        </div>

        {/* Row B */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", minHeight: 34 }}>
          <span
            style={{
              font: `400 16px/21px ${HK}`,
              color: "var(--color-secondary, #124446)",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              maxWidth: "50%",
            }}
          >
            {unitTypeText}
          </span>
          <span
            style={{
              background: "var(--color-tint-20, rgba(18, 68, 70, 0.2))",
              padding: "4px 6px",
              borderRadius: "var(--radius-chip, 4px)",
              font: `600 20px/26px ${HK}`,
              color: "var(--color-secondary, #124446)",
              whiteSpace: "nowrap",
            }}
          >
            {displayPrice}
          </span>
        </div>

        <div style={{ height: 1, background: "var(--color-tint-20, rgba(18, 68, 70, 0.2))", width: "100%" }} />

        {/* Row C */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", minHeight: 29 }}>
          <span style={{ font: `400 16px/21px ${HK}`, color: "var(--color-secondary, #124446)" }}>
            {project.possession ? `Possession ${project.possession}` : project.status}
          </span>
          <span style={{ font: `400 16px/21px ${HK}`, color: "var(--color-secondary, #124446)" }}>
            {project.unitSizes || ""}
          </span>
        </div>

        {/* Buttons row */}
        <div
          className="project-card-actions"
          style={{ display: "flex", gap: 18, alignItems: "center", height: 45, marginTop: 4 }}
        >
          <Link
            href={`/properties/${project.slug}`}
            style={{
              flex: 1,
              height: 45,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "var(--radius-btn, 6px)",
              font: `400 16px/21px ${HK}`,
              background: "var(--color-secondary, #124446)",
              border: "1px solid var(--color-gold, #D3A479)",
              color: "var(--color-white, #FFFFFF)",
              textDecoration: "none",
              whiteSpace: "nowrap",
              boxSizing: "border-box",
            }}
          >
            View Details
          </Link>

          <button
            type="button"
            onClick={() => onEnquire(project)}
            style={{
              flex: 1,
              height: 45,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "var(--radius-btn, 6px)",
              font: `400 16px/21px ${HK}`,
              background: "var(--color-white, #FFFFFF)",
              border: "1px solid var(--color-secondary, #124446)",
              color: "var(--color-secondary, #124446)",
              cursor: "pointer",
              whiteSpace: "nowrap",
              boxSizing: "border-box",
            }}
          >
            Submit Enquiry
          </button>

          <button
            type="button"
            onClick={() => onToggleCompare(project.slug)}
            style={{
              flex: 1,
              height: 45,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              borderRadius: "var(--radius-btn, 6px)",
              font: `400 16px/21px ${HK}`,
              border: "1px solid var(--color-secondary, #124446)",
              color: "var(--color-secondary, #124446)",
              background: "var(--color-white, #FFFFFF)",
              cursor: "pointer",
              whiteSpace: "nowrap",
              boxSizing: "border-box",
            }}
          >
            <span
              style={{
                width: 14,
                height: 14,
                border: "1px solid var(--color-tertiary, #557173)",
                borderRadius: 3,
                background: isCompared ? "var(--color-secondary, #124446)" : "transparent",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#FFFFFF",
                fontSize: 10,
                flexShrink: 0,
              }}
            >
              {isCompared ? "✓" : ""}
            </span>
            Compare
          </button>
        </div>
      </div>
    </div>
  );
}
