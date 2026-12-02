"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import type { Project } from "@/models/project";
import { ProjectCard } from "@/components/common/ProjectCard";
import { SectionHeading } from "../shared/SectionHeading";
import { getComparedRaw, subscribeCompare, togglePropertyCompare } from "@/lib/propertyStorage";

interface SimilarPropertiesProps {
  projects: Project[];
  city: string;
  cityProjectCount?: number;
  onEnquireProject: (project: Project) => void;
}

const HK = 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif';

export function SimilarProperties({
  projects,
  city,
  cityProjectCount = 0,
  onEnquireProject,
}: SimilarPropertiesProps) {
  const comparedRaw = useSyncExternalStore(subscribeCompare, getComparedRaw, () => "[]");
  let comparedSlugs: string[] = [];
  try {
    const parsed = JSON.parse(comparedRaw);
    if (Array.isArray(parsed)) comparedSlugs = parsed;
  } catch {
    comparedSlugs = [];
  }

  if (!projects || projects.length === 0) return null;

  const displayCount = cityProjectCount > 0 ? cityProjectCount : projects.length;
  const viewAllHref = city ? `/properties?city=${encodeURIComponent(city)}` : "/properties";
  const viewAllLabel = city
    ? `View all ${displayCount} projects in ${city}`
    : `View all ${displayCount} projects`;

  return (
    <section
      className="pd-similar-section"
      style={{
        width: "100%",
        background: "var(--color-primary, #F8FFFB)",
        padding: "56px 0 64px",
        display: "flex",
        flexDirection: "column",
        gap: 56,
        boxSizing: "border-box",
      }}
    >
      <div className="pd-similar-heading-wrap" style={{ maxWidth: 1440, width: "100%", margin: "0 auto" }}>
        <SectionHeading>Similar Properties</SectionHeading>
      </div>

      <div
        className="pd-similar-scroller no-scrollbar"
        style={{
          overflowX: "auto",
          overflowY: "clip",
          padding: "16px 0 16px 120px",
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        <div
          className="pd-similar-track-desktop"
          style={{
            display: "flex",
            gap: 40,
            width: "max-content",
            paddingRight: 120,
          }}
        >
          {projects.map((project) => (
            <ProjectCard
              key={project.slug || project.id}
              project={project}
              variant="desktop"
              width={544}
              shadow="var(--shadow-card, 0 4px 12px rgba(0, 0, 0, 0.25))"
              isCompared={comparedSlugs.includes(project.slug)}
              onToggleCompare={(slug) => togglePropertyCompare(slug)}
              onEnquire={onEnquireProject}
            />
          ))}
        </div>

        <div
          className="pd-similar-track-mobile"
          style={{
            display: "none",
            gap: 16,
            width: "max-content",
          }}
        >
          {projects.map((project) => (
            <ProjectCard
              key={`m-${project.slug || project.id}`}
              project={project}
              variant="mobile"
              shadow="var(--shadow-card-mobile, 0 4px 7px rgba(0, 0, 0, 0.25))"
              isCompared={comparedSlugs.includes(project.slug)}
              onToggleCompare={(slug) => togglePropertyCompare(slug)}
              onEnquire={onEnquireProject}
            />
          ))}
        </div>
      </div>

      <div className="pd-similar-cta-wrap" style={{ display: "none", justifyContent: "center" }}>
        <Link
          href={viewAllHref}
          className="pd-similar-cta-btn"
          style={{
            minWidth: 246,
            height: 42,
            borderRadius: "var(--radius-card, 8px)",
            background: "var(--color-primary, #F8FFFB)",
            border: "1px solid var(--color-gold, #D3A479)",
            color: "var(--color-secondary, #124446)",
            fontFamily: HK,
            fontSize: 14,
            fontWeight: 400,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            textDecoration: "none",
            padding: 12,
            whiteSpace: "nowrap",
            boxSizing: "border-box",
          }}
        >
          <span>{viewAllLabel}</span>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            style={{ flexShrink: 0 }}
          >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </Link>
      </div>
    </section>
  );
}
