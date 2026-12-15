import type { Project } from "@/models/project";
import { ProjectShowcaseSection } from "@/components/home/ProjectShowcaseSection";
import { buildSearchHref } from "@/lib/searchParams";
import { CitySection, CitySectionEmpty } from "./CitySectionShell";

interface Props {
  cityName: string;
  projects: Project[];
  totalProjectCount: number;
}

/**
 * Section 1: featured projects for this city. Reuses the shared showcase and
 * project card, so View Details, Submit Enquiry and Compare keep working.
 */
export function CityFeaturedProjects({ cityName, projects, totalProjectCount }: Props) {
  return (
    <CitySection title="Featured Projects" variant="light">
      {projects.length > 0 ? (
        <ProjectShowcaseSection
          projects={projects}
          selectedCity={cityName}
          totalProjectCount={totalProjectCount}
          viewAllHref={buildSearchHref({ city: cityName })}
        />
      ) : (
        <CitySectionEmpty message={`No featured projects in ${cityName} right now.`} />
      )}
    </CitySection>
  );
}
