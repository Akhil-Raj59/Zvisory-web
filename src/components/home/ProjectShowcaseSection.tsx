"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import type { Project } from "@/models/project";
import { ContactModal, ContactModalProjectContext } from "@/components/layout/ContactModal";
import { ProjectCard } from "@/components/common/ProjectCard";
import { getComparedRaw, subscribeCompare } from "@/lib/propertyStorage";

const HK = '"Hanken Grotesk", system-ui, sans-serif';

interface ProjectShowcaseSectionProps {
  projects: Project[];
  selectedCity?: string;
  loading?: boolean;
}

export function ProjectShowcaseSection({ projects, selectedCity, loading = false }: ProjectShowcaseSectionProps) {
  const comparedRaw = useSyncExternalStore(subscribeCompare, getComparedRaw, () => "[]");
  let comparedSlugs: string[] = [];
  try {
    const parsed = JSON.parse(comparedRaw);
    if (Array.isArray(parsed)) comparedSlugs = parsed;
  } catch {
    comparedSlugs = [];
  }
  const [selectedProjectForEnquiry, setSelectedProjectForEnquiry] =
    useState<ContactModalProjectContext | null>(null);

  const sourceProjects = Array.isArray(projects) ? projects : [];
  const displayedProjects = sourceProjects.slice(0, 6);
  const primaryCity = selectedCity || sourceProjects?.[0]?.city || "Hyderabad";
  const projectCount = sourceProjects.length;

  function toggleCompare(slug: string) {
    let next: string[];
    if (comparedSlugs.includes(slug)) {
      next = comparedSlugs.filter((s) => s !== slug);
    } else {
      if (comparedSlugs.length >= 3) {
        alert("You can compare up to 3 projects at a time.");
        return;
      }
      next = [...comparedSlugs, slug];
    }
    try {
      localStorage.setItem("zvisory_compare_projects", JSON.stringify(next));
      window.dispatchEvent(new CustomEvent("zvisory_compare_updated", { detail: { slugs: next } }));
    } catch {
      // Ignore localStorage write error
    }
  }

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

          {loading && displayedProjects.length === 0 ? (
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
              Loading projects in {primaryCity}...
            </div>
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
                    isCompared={comparedSlugs.includes(project.slug)}
                    onToggleCompare={toggleCompare}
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
                    isCompared={comparedSlugs.includes(project.slug)}
                    onToggleCompare={toggleCompare}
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
            href={`/search?city=${encodeURIComponent(primaryCity)}`}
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
            <span>View all {projectCount > 0 ? projectCount : 20} projects in {primaryCity}</span>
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
        {comparedSlugs.length > 0 && (
          <div
            style={{
              position: "fixed",
              bottom: 24,
              right: 24,
              zIndex: 40,
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "10px 18px",
              background: "#124446",
              color: "#F8FFFB",
              borderRadius: 9999,
              boxShadow: "0 8px 24px rgba(18,68,70,0.35)",
            }}
          >
            <span style={{ font: `600 13px ${HK}` }}>
              Comparing {comparedSlugs.length}/3 projects
            </span>
            <Link
              href="/search?compare=true"
              style={{
                background: "#D3A479",
                color: "#124446",
                padding: "6px 14px",
                borderRadius: 9999,
                font: `700 11px ${HK}`,
                textDecoration: "none",
                textTransform: "uppercase",
              }}
            >
              Compare Now →
            </Link>
          </div>
        )}
      </div>

      {/* ContactModal */}
      {selectedProjectForEnquiry && (
        <ContactModal
          projectContext={selectedProjectForEnquiry}
          onClose={() => setSelectedProjectForEnquiry(null)}
        />
      )}
    </>
  );
}
