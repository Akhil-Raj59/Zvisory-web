"use client";

import { useSyncExternalStore } from "react";
import type { Project } from "@/models/project";
import { ProjectCard } from "@/components/common/ProjectCard";
import { SectionHeading } from "../shared/SectionHeading";
import { getComparedRaw, subscribeCompare, togglePropertyCompare } from "@/lib/propertyStorage";

interface SimilarPropertiesProps {
  projects: Project[];
  onEnquireProject: (project: Project) => void;
}

export function SimilarProperties({ projects, onEnquireProject }: SimilarPropertiesProps) {
  const comparedRaw = useSyncExternalStore(subscribeCompare, getComparedRaw, () => "[]");
  let comparedSlugs: string[] = [];
  try {
    const parsed = JSON.parse(comparedRaw);
    if (Array.isArray(parsed)) comparedSlugs = parsed;
  } catch {
    comparedSlugs = [];
  }

  if (!projects || projects.length === 0) return null;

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
      <div style={{ maxWidth: 1440, width: "100%", margin: "0 auto" }}>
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
              width={544}
              shadow="var(--shadow-card, 0 4px 12px rgba(0, 0, 0, 0.25))"
              isCompared={comparedSlugs.includes(project.slug)}
              onToggleCompare={(slug) => togglePropertyCompare(slug)}
              onEnquire={onEnquireProject}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
