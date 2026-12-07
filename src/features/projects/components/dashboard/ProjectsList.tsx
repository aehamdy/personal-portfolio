import Image from "next/image";
import Link from "next/link";

import type { Project } from "@/features/projects/types/project.types";
import DeleteProjectButton from "./DeleteProjectButton";

type ProjectsListProps = {
  projects: Project[];
};

function formatDate(date?: Date | string | null) {
  if (!date) return "Not published";

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export default function ProjectsList({ projects }: ProjectsListProps) {
  if (projects.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-surface px-6 py-20 text-center">
        <h2 className="text-lg font-semibold">No projects found</h2>
        <p className="mt-2 text-sm text-muted">
          Try changing your search or status filter.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border">
      <div className="hidden grid-cols-[minmax(0,2fr)_1fr_1fr_1fr_auto] gap-5 border-b border-border bg-surface px-6 py-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted lg:grid">
        <span>Project</span>
        <span>Type</span>
        <span>Status</span>
        <span>Updated</span>
        <span>Actions</span>
      </div>

      <div className="divide-y divide-border">
        {projects.map((project) => (
          <article
            key={String(project._id)}
            className="grid gap-4 bg-background px-5 py-5 transition-colors hover:bg-surface/60 sm:px-6 lg:grid-cols-[minmax(0,2fr)_1fr_1fr_1fr_auto] lg:items-center lg:gap-5"
          >
            <div className="flex min-w-0 items-center gap-4">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-surface">
                {project.thumbnail?.url ? (
                  <Image
                    src={project.thumbnail.url}
                    alt={project.thumbnail.alt || project.title}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                ) : (
                  <span className="flex h-full items-center justify-center font-display text-2xl text-muted">
                    {project.title.slice(0, 1).toUpperCase()}
                  </span>
                )}
              </div>

              <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold">
                  {project.title}
                </h2>
                <p className="mt-1 truncate text-xs text-muted">
                  /{project.slug}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {project.isFeatured && (
                    <span className="rounded-full bg-accent/10 px-2 py-1 text-[10px] font-medium text-accent">
                      Featured
                    </span>
                  )}

                  <span className="text-[10px] text-muted">
                    Order #{project.order}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <span className="text-[10px] uppercase tracking-wider text-muted lg:hidden">
                Type
              </span>
              <p className="mt-1 text-xs text-foreground">{project.type}</p>
            </div>

            <div>
              <span className="text-[10px] uppercase tracking-wider text-muted lg:hidden">
                Status
              </span>
              <span
                className={[
                  "mt-1 inline-flex rounded-full px-2.5 py-1 text-[10px] font-medium",
                  project.status === "published"
                    ? "bg-emerald-500/10 text-emerald-500"
                    : "bg-amber-500/10 text-amber-500",
                ].join(" ")}
              >
                {project.status === "published" ? "Published" : "Draft"}
              </span>
            </div>

            <div>
              <span className="text-[10px] uppercase tracking-wider text-muted lg:hidden">
                Updated
              </span>
              <p className="mt-1 text-xs text-muted">
                {formatDate(project.updatedAt)}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href={`/dashboard/projects/${project._id}/edit`}
                className="text-xs font-medium text-accent transition hover:opacity-70"
              >
                Edit
              </Link>

              {project.status === "published" && (
                <Link
                  href={`/projects/${project.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-muted transition hover:text-foreground"
                >
                  View
                </Link>
              )}

              <DeleteProjectButton
                projectId={String(project._id)}
                projectTitle={project.title}
              />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
