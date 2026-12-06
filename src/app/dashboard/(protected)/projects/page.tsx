import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";

import ProjectsFilters from "@/features/projects/components/dashboard/ProjectsFilters";
import ProjectsList from "@/features/projects/components/dashboard/ProjectsList";
import { getAdminProjects } from "@/features/projects/server/project.service";
import ROUTES from "@/config/routes";

export const metadata: Metadata = {
  title: "Projects",
  description: "Manage your portfolio projects.",
};

type ProjectsPageProps = {
  searchParams: Promise<{
    search?: string;
    status?: string;
  }>;
};

async function ProjectsContent({ searchParams }: ProjectsPageProps) {
  // All request-time work belongs inside this Suspense boundary.
  await connection();

  const params = await searchParams;

  const search = params.search?.trim() ?? "";
  const status =
    params.status === "published" || params.status === "draft"
      ? params.status
      : "all";

  const projects = await getAdminProjects({
    search,
    status: status === "all" ? undefined : status,
  });

  const publishedCount = projects.filter(
    (project) => project.status === "published",
  ).length;

  const draftCount = projects.filter(
    (project) => project.status === "draft",
  ).length;

  return (
    <main className="px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
      <div className="mx-auto w-full max-w-[1600px]">
        <div className="mb-9 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted">
              Content management
            </p>

            <h1 className="mt-2 font-display font-semibold uppercase text-5xl tracking-wide sm:text-6xl">
              Projects
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
              Manage your portfolio projects, publication status, and featured
              work.
            </p>
          </div>

          <Link
            href={ROUTES.createNewProject}
            className="inline-flex h-11 items-center justify-center rounded-xl bg-foreground px-5 text-sm font-medium text-background transition hover:opacity-85"
          >
            Create project
            <span aria-hidden="true" className="ml-3 text-lg">
              +
            </span>
          </Link>
        </div>

        <div className="mb-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-border bg-surface p-5">
            <p className="text-xs text-muted">Matching projects</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums">
              {projects.length}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5">
            <p className="text-xs text-muted">Published</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums">
              {publishedCount}
            </p>
          </div>

          <div className="col-span-2 rounded-2xl border border-border bg-surface p-5 sm:col-span-1">
            <p className="text-xs text-muted">Drafts</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums">
              {draftCount}
            </p>
          </div>
        </div>

        <ProjectsFilters search={search} status={status} />

        <div className="mb-4 mt-8 flex items-center justify-between">
          <h2 className="text-sm font-semibold">All projects</h2>
          <p className="text-xs text-muted">
            {projects.length} {projects.length === 1 ? "project" : "projects"}
          </p>
        </div>

        <ProjectsList projects={projects} />
      </div>
    </main>
  );
}

function ProjectsLoading() {
  return (
    <main className="px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
      <div className="mx-auto w-full max-w-[1600px]">
        <p className="text-sm text-muted">Loading projects...</p>
      </div>
    </main>
  );
}

export default function DashboardProjectsPage({
  searchParams,
}: ProjectsPageProps) {
  return (
    <Suspense fallback={<ProjectsLoading />}>
      <ProjectsContent searchParams={searchParams} />
    </Suspense>
  );
}
