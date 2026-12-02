import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { projectService } from "@/services/projectService";
import { PropertyDetailsView } from "@/components/property-details/PropertyDetailsView";
import {
  buildPropertyJsonLd,
  buildPropertyMetadata,
  mapProjectToViewModel,
} from "@/lib/propertyDetailsMapper";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  const projects = await projectService.getAllProjects();
  return projects.map((p) => ({ id: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const project = await projectService.getProjectBySlug(id);
  return buildPropertyMetadata(project);
}

export default async function PropertyDetailPage({ params }: Props) {
  const { id } = await params;
  const project = await projectService.getProjectBySlug(id);

  if (!project || (project.statusVisibility && project.statusVisibility !== "published")) {
    notFound();
  }

  const [similar, cityResult] = await Promise.all([
    projectService.getSimilarProjects(id, 4),
    projectService.getPaginatedProjects({ city: project.city, limit: 1 }),
  ]);
  const viewModel = mapProjectToViewModel(project, similar, cityResult.total || 0);
  const jsonLd = buildPropertyJsonLd(project);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PropertyDetailsView vm={viewModel} />
    </>
  );
}
