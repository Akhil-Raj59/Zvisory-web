"use client";

import { useState } from "react";
import Link from "next/link";
import type { Project } from "@/models/project";
import { ContactModal, ContactModalProjectContext } from "@/components/layout/ContactModal";
import { ProjectCard } from "@/components/common/ProjectCard";
import { ZvisoryLoader } from "@/components/common/ZvisoryLoader";
import { ComparePropertiesModal } from "@/components/modals/ComparePropertiesModal";
import { useCompareProperties } from "@/hooks/useCompareProperties";

const HK = '"Hanken Grotesk", system-ui, sans-serif';

interface ProjectShowcaseSectionProps {
  projects: Project[];
  selectedCity?: string;
  loading?: boolean;
  /** Optional overrides used by the City Page; defaults keep Home unchanged. */
  totalProjectCount?: number;
  viewAllHref?: string;
  viewAllLabel?: string;
}

export function ProjectShowcaseSection({
  projects,
  selectedCity,
  loading = false,
  totalProjectCount,
  viewAllHref,
  viewAllLabel,
}: ProjectShowcaseSectionProps) {
  const { isCompared, toggleCompare, count: compareCount, max: maxCompare } = useCompareProperties();
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [selectedProjectForEnquiry, setSelectedProjectForEnquiry] =
    useState<ContactModalProjectContext | null>(null);

  const sourceProjects = Array.isArray(projects) ? projects : [];
  const displayedProjects = sourceProjects.slice(0, 6);
  const primaryCity = selectedCity || sourceProjects?.[0]?.city || "Hyderabad";
  const projectCount = totalProjectCount ?? sourceProjects.length;

  function openEnquiry(project: Project) {
    setSelectedProjectForEnquiry({
      projectId: project._id || project.id,
      projectName: project.title,
      projectSlug: project.slug,
      city: project.city,
      developer: project.developer,
      projectUrl:
        typeof window !== "undefined"
          ? `${window.location.origin}/properties/${project.slug}`
          : "",
      formType: "project_card_enquiry",
      formLocation: "homepage_featured_section",
    });
  }

  return (
    <>
      <div style={{ width: "100%", position: "relative" }}>
        {/* Horizontal scroll row with responsive styling */}
        <div
          className="city-cards-row"
          style={{
            display: "flex",
            gap: 40,
            alignItems: "flex-start",
            overflowX: "auto",
            padding: "24px 0 24px 120px",
            width: "100%",
            boxSizing: "border-box",
          }}
        >
          <style>{`
            .city-cards-row::-webkit-scrollbar { display: none; }
            .city-cards-row { -ms-overflow-style: none; scrollbar-width: none; }
          `}</style>

          {loading ? (
            <ZvisoryLoader variant="inline" minHeight={260} message={`Loading projects in ${primaryCity}...`} />
          ) : displayedProjects.length === 0 ? (
            <div
              style={{
                padding: "48px 24px",
                color: "#557173",
                fontFamily: HK,
                fontSize: 16,
                textAlign: "center",
                width: "100%",
              }}
            >
              No projects found for {primaryCity}.
            </div>
          ) : (
            <>
              <div className="city-cards-track-desktop" style={{ display: "flex", gap: 40 }}>
                {displayedProjects.map((project) => (
                  <ProjectCard
                    key={project.slug || project.id}
                    project={project}
                    variant="desktop"
                    isCompared={isCompared(project.slug)}
                    onToggleCompare={() => toggleCompare(project)}
                    onEnquire={openEnquiry}
                  />
                ))}
              </div>
              <div className="city-cards-track-mobile" style={{ display: "none", gap: 16 }}>
                {displayedProjects.map((project) => (
                  <ProjectCard
                    key={`m-${project.slug || project.id}`}
                    project={project}
                    variant="mobile"
                    mobileWidth={375}
                    mobileImageHeight={200}
                    isCompared={isCompared(project.slug)}
                    onToggleCompare={() => toggleCompare(project)}
                    onEnquire={openEnquiry}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* View all button */}
        <div className="browse-view-all-wrap" style={{ display: "flex", justifyContent: "center", paddingTop: 16 }}>
          <Link
            href={viewAllHref || `/search?city=${encodeURIComponent(primaryCity)}`}
            className="browse-view-all-btn"
            style={{
              display: "flex",
              gap: 8,
              alignItems: "center",
              padding: "12px 16px",
              border: "1px solid #D3A479",
              borderRadius: 8,
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.25)",
              font: `400 16px/21px ${HK}`,
              color: "#124446",
              background: "#F8FFFB",
              cursor: "pointer",
              textDecoration: "none",
            }}
          >
            <span>
              {viewAllLabel ||
                `View all ${projectCount > 0 ? projectCount : 20} projects in ${primaryCity}`}
            </span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/figma-assets/Browse City/arrow_right_alt_24dp_124446_FILL0_wght400_GRAD0_opsz24.svg"
              alt="arrow"
              width={24}
              height={24}
              className="browse-view-all-arrow"
              style={{ display: "block" }}
            />
          </Link>
        </div>

        {/* Compare floating badge if projects are selected */}
        {compareCount > 0 && (
          <>
            <style>{`
              .compare-float-bar {
                position: fixed;
                bottom: 24px;
                right: 24px;
                z-index: 40;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 12px;
                padding: 8px 10px 8px 18px;
                background: #124446;
                color: #F8FFFB;
                border-radius: 9999px;
                box-shadow: 0 8px 24px rgba(18, 68, 70, 0.35);
                max-width: calc(100vw - 32px);
                box-sizing: border-box;
              }
              .compare-float-text {
                display: inline-flex;
                align-items: center;
                font: 600 13px/18px ${HK};
                white-space: nowrap;
              }
              .compare-float-btn {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                height: 38px;
                padding: 0 16px;
                background: #D3A479;
                color: #124446;
                border: none;
                border-radius: 9999px;
                font: 700 12px/1 ${HK};
                letter-spacing: 0.02em;
                text-transform: uppercase;
                white-space: nowrap;
                cursor: pointer;
                flex-shrink: 0;
                transition: background 150ms ease;
              }
              .compare-float-btn:hover { background: #c29367; }
              @media (max-width: 480px) {
                .compare-float-bar {
                  left: 12px;
                  right: 12px;
                  bottom: 12px;
                  max-width: none;
                  justify-content: space-between;
                  gap: 8px;
                  padding: 8px 8px 8px 14px;
                }
                .compare-float-text {
                  font-size: 12px;
                  overflow: hidden;
                  text-overflow: ellipsis;
                }
                .compare-float-btn {
                  height: 36px;
                  padding: 0 14px;
                  font-size: 11px;
                }
              }
            `}</style>
            <div className="compare-float-bar">
              <span className="compare-float-text">
                Comparing {compareCount}/{maxCompare} properties
              </span>
              <button
                type="button"
                className="compare-float-btn"
                onClick={() => setCompareModalOpen(true)}
              >
                Compare Now →
              </button>
            </div>
          </>
        )}
      </div>

      {/* ContactModal */}
      {selectedProjectForEnquiry && (
        <ContactModal
          projectContext={selectedProjectForEnquiry}
          onClose={() => setSelectedProjectForEnquiry(null)}
        />
      )}

      <ComparePropertiesModal isOpen={compareModalOpen} onClose={() => setCompareModalOpen(false)} />
    </>
  );
}
