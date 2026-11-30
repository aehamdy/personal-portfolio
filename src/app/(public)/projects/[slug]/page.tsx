import { Suspense, cache } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import ProjectDetails from "@/features/projects/components/project-details/ProjectDetails";
import {
  getAdjacentPublishedProjects,
  getPublishedProjectBySlug,
} from "@/features/projects/server/project.service";
import { serializeProject } from "@/features/projects/utils/serialize-project";
import type { Metadata } from "next";
import ProjectDetailsFallback from "@/features/projects/components/project-details/ProjectDetailsFallback";

type ProjectPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

// Reuse the project lookup between metadata and page rendering.
const getProject = cache((slug: string) => {
  return getPublishedProjectBySlug(slug);
});

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  await connection();

  const { slug } = await params;
  const project = await getProject(slug);

  if (!project) {
    return {
      title: "Project Not Found | Ahmed Essam",
      description: "The project you're looking for could not be found.",
    };
  }

  const title = `${project.title} | Ahmed Essam`;

  const description =
    project.shortDescription ||
    `Explore ${project.title}, a frontend development project by Ahmed Essam. Discover its features, technologies, and implementation details.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
    },
  };
}

async function ProjectDetailsContent({ params }: ProjectPageProps) {
  await connection();

  const { slug } = await params;
  const project = await getProject(slug);

  if (!project) {
    notFound();
  }

  const { previousProject, nextProject } = await getAdjacentPublishedProjects(
    project.order,
  );

  return (
    <ProjectDetails
      project={serializeProject(project)}
      previousProject={
        previousProject ? serializeProject(previousProject) : null
      }
      nextProject={nextProject ? serializeProject(nextProject) : null}
    />
  );
}

export default function ProjectDetailsPage({ params }: ProjectPageProps) {
  return (
    <Suspense fallback={<ProjectDetailsFallback />}>
      <ProjectDetailsContent params={params} />
    </Suspense>
  );
}
