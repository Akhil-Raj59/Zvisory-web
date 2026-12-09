"use client";

import { useState, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { Project } from "@/models/project";
import { ZvisoryLoader } from "@/components/common/ZvisoryLoader";
import { useSavedProperties } from "@/hooks/useSavedProperties";

const FALLBACK_PROJECT_IMG = "/figma-assets/Browse City/Project image.avif";

const DEVELOPER_ICON_SRC = "/figma-assets/Browse City/devIcon.svg";
const LOCATION_ICON_SRC = "/figma-assets/Browse City/myLocationIcon.svg";
const HK = 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif';

interface ProjectCardProps {
  project: Project;
  isCompared: boolean;
  onToggleCompare: (slug: string) => void;
  onEnquire: (project: Project) => void;
  width?: number;
  shadow?: string;
  variant?: "desktop" | "mobile";
  mobileWidth?: number;
  mobileImageHeight?: number;
}

function DeveloperIcon({ size = 14 }: { size?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={DEVELOPER_ICON_SRC}
      alt="Developer"
      width={size}
      height={size}
      style={{ width: size, height: size, objectFit: "contain", flexShrink: 0 }}
      onError={(e) => {
        e.currentTarget.style.display = "none";
      }}
    />
  );
}

function LocationIcon({ size = 14 }: { size?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={LOCATION_ICON_SRC}
      alt="Location"
      width={size}
      height={size}
      style={{ width: size, height: size, objectFit: "contain", flexShrink: 0 }}
      onError={(e) => {
        e.currentTarget.style.display = "none";
      }}
    />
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
  variant = "desktop",
  mobileWidth = 320,
  mobileImageHeight = 180,
}: ProjectCardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [navFromPath, setNavFromPath] = useState<string | null>(null);
  const isNavigating = navFromPath === pathname;
  const setIsNavigating = (active: boolean) => setNavFromPath(active ? pathname : null);
  const { isSaved, toggleSaved } = useSavedProperties();
  const saved = isSaved(project.slug);
  const detailsHref = `/properties/${project.slug}`;

  const isMobile = variant === "mobile";
  const imgSrc = project.image || project.cardBanner || project.bannerUrl || FALLBACK_PROJECT_IMG;
  const unitTypeText = Array.isArray(project.unitType)
    ? project.unitType.join(", ")
    : project.unitType || project.propertyType || "";

  const displayPrice = project.startingPrice
    ? project.startingPrice.startsWith("₹")
      ? project.startingPrice
      : `₹ ${project.startingPrice}`
    : "₹ On Request";

  const cardWidth = isMobile ? mobileWidth : width;
  const cardShadow = isMobile ? "var(--shadow-card-mobile, 0 4px 7px rgba(0, 0, 0, 0.25))" : shadow;
  const secondaryBorder = isMobile
    ? "1px solid var(--color-border-soft, rgba(18, 68, 70, 0.2))"
    : "1px solid var(--color-secondary, #124446)";

  const handleCardClick = (e: MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    // Ignore clicks on buttons, links, or elements inside them
    if (target.closest("button, a")) return;
    // Preserve middle-click / modifier-click behavior if needed
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      window.open(detailsHref, "_blank", "noopener,noreferrer");
      return;
    }
    setIsNavigating(true);
    router.push(detailsHref);
  };

  return (
    <>
      {isNavigating && (
        <ZvisoryLoader
          variant="overlay"
          message={`Opening ${project.title}...`}
          subMessage="Fetching floor plans, pricing & RERA details"
        />
      )}

      <div
        className={isMobile ? "project-card-mobile" : "project-card"}
        onClick={handleCardClick}
        style={{
          width: cardWidth,
          maxWidth: isMobile && mobileWidth > 320 ? "calc(100vw - 40px)" : undefined,
          minWidth: isMobile ? Math.min(mobileWidth, 320) : Math.min(width, 480),
          flexShrink: 0,
          background: "var(--color-white, #FFFFFF)",
          borderRadius: "var(--radius-pcard, 20px)",
          boxShadow: cardShadow,
          display: "flex",
          flexDirection: "column",
          gap: isMobile ? 8 : 0,
          overflow: "hidden",
          cursor: "pointer",
        }}
      >
        {/* Card image + Bookmark button */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: isMobile ? mobileImageHeight : 306,
            borderRadius: "20px 20px 0 0",
            overflow: "hidden",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imgSrc}
            alt={project.title}
            className="project-card-img"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
            onError={(e) => {
              (e.target as HTMLImageElement).src = FALLBACK_PROJECT_IMG;
            }}
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleSaved(project);
            }}
            aria-label={saved ? `Remove ${project.title} from saved properties` : `Save ${project.title}`}
            title={saved ? "Saved" : "Save property"}
            style={{
              position: "absolute",
              top: 12,
              right: 12,
              width: 34,
              height: 34,
              borderRadius: "50%",
              background: "rgba(255, 255, 255, 0.92)",
              border: "1px solid rgba(211, 164, 121, 0.85)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.16)",
              padding: 0,
            }}
          >
            <svg
              width={16}
              height={16}
              viewBox="0 0 24 24"
              fill={saved ? "#124446" : "none"}
              stroke="#124446"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 3h14a1 1 0 0 1 1 1v17l-8-4-8 4V4a1 1 0 0 1 1-1z" />
            </svg>
          </button>
        </div>

        {/* Card body */}
        <div
          style={{
            padding: isMobile ? "0 12px 12px" : "0 16px 16px",
            display: "flex",
            flexDirection: "column",
            gap: 8,
            boxSizing: "border-box",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 4, paddingTop: isMobile ? 0 : 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span
                style={{
                  font: isMobile ? `600 18px/27px ${HK}` : `600 20px/26px ${HK}`,
                  color: "var(--color-secondary, #124446)",
                  maxWidth: "74%",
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
                  gap: isMobile ? 2 : 5,
                  alignItems: "center",
                  font: isMobile ? `400 12px/15px ${HK}` : `400 11px/14px ${HK}`,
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
              {/* Developer SVG icon from figma-assets */}
              <DeveloperIcon size={isMobile ? 16 : 14} />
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
              {/* Location SVG icon from figma-assets */}
              <LocationIcon size={isMobile ? 16 : 14} />
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {project.location || (project.microMarket ? `${project.microMarket}, ${project.city}` : project.city)}
              </span>
            </div>
          </div>

          {/* Row B */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", minHeight: isMobile ? 28 : 34 }}>
            <span
              style={{
                font: isMobile ? `400 14px/18px ${HK}` : `400 16px/21px ${HK}`,
                color: "var(--color-secondary, #124446)",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                maxWidth: "52%",
              }}
            >
              {unitTypeText}
            </span>
            <span
              style={{
                background: "var(--color-tint-20, rgba(18, 68, 70, 0.2))",
                padding: "4px 6px",
                borderRadius: "var(--radius-chip, 4px)",
                font: isMobile ? `600 15px/20px ${HK}` : `600 20px/26px ${HK}`,
                color: "var(--color-secondary, #124446)",
                whiteSpace: "nowrap",
              }}
            >
              {displayPrice}
            </span>
          </div>

          <div style={{ height: 1, background: "var(--color-tint-20, rgba(18, 68, 70, 0.2))", width: "100%" }} />

          {/* Row C */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", minHeight: isMobile ? 18 : 29 }}>
            <span style={{ font: isMobile ? `400 14px/18px ${HK}` : `400 16px/21px ${HK}`, color: "var(--color-secondary, #124446)" }}>
              {project.possession ? `Possession ${project.possession}` : project.status}
            </span>
            <span style={{ font: isMobile ? `400 14px/18px ${HK}` : `400 16px/21px ${HK}`, color: "var(--color-secondary, #124446)" }}>
              {project.unitSizes || ""}
            </span>
          </div>

          {/* Buttons row */}
          <div
            className={isMobile ? undefined : "project-card-actions"}
            style={{
              display: "flex",
              gap: isMobile ? 8 : 18,
              alignItems: "center",
              height: isMobile ? 28 : 45,
              marginTop: isMobile ? 0 : 4,
            }}
          >
            <Link
              href={detailsHref}
              onClick={(e) => {
                e.stopPropagation();
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  setIsNavigating(true);
                }
              }}
              style={{
                flex: "1 0 0",
                minWidth: 0,
                height: isMobile ? 28 : 45,
                padding: isMobile ? "6px 4px" : 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "var(--radius-btn, 6px)",
                font: isMobile ? `400 12px/15px ${HK}` : `400 16px/21px ${HK}`,
                background: "var(--color-secondary, #124446)",
                border: "1px solid var(--color-gold, #D3A479)",
                color: "var(--color-white, #FFFFFF)",
                textDecoration: "none",
                whiteSpace: "nowrap",
                overflow: "hidden",
                boxSizing: "border-box",
              }}
            >
              View Details
            </Link>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEnquire(project);
              }}
              style={{
                flex: "1 0 0",
                minWidth: 0,
                height: isMobile ? 28 : 45,
                padding: isMobile ? "6px 4px" : 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "var(--radius-btn, 6px)",
                font: isMobile ? `400 12px/15px ${HK}` : `400 16px/21px ${HK}`,
                background: "var(--color-white, #FFFFFF)",
                border: secondaryBorder,
                color: "var(--color-secondary, #124446)",
                cursor: "pointer",
                whiteSpace: "nowrap",
                overflow: "hidden",
                boxSizing: "border-box",
              }}
            >
              Submit Enquiry
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleCompare(project.slug);
              }}
              style={{
                flex: "1 0 0",
                minWidth: 0,
                height: isMobile ? 28 : 45,
                padding: isMobile ? "6px 4px" : 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: isMobile ? 7 : 6,
                borderRadius: "var(--radius-btn, 6px)",
                font: isMobile ? `400 12px/15px ${HK}` : `400 16px/21px ${HK}`,
                border: secondaryBorder,
                color: "var(--color-secondary, #124446)",
                background: "var(--color-white, #FFFFFF)",
                cursor: "pointer",
                whiteSpace: "nowrap",
                overflow: "hidden",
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
    </>
  );
}