import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";

import ProjectForm from "@/features/projects/components/dashboard/ProjectForm";
import { getProjectById } from "@/features/projects/server/project.service";
import { serializeProject } from "@/features/projects/utils/serialize-project";
import type { Project } from "@/features/projects/types/project.types";
import { connection } from "next/server";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "Edit Project",
  description: "Update an existing portfolio project.",
};

type ProjectEditorPageProps = {
  params: Promise<{ id: string }>;
};

async function ProjectEditorContent({ params }: ProjectEditorPageProps) {
  await connection();

  const { id } = await params;

  if (!/^[a-f\d]{24}$/i.test(id)) {
    notFound();
  }

  const project = await getProjectById(id);

  if (!project) {
    notFound();
  }

  const initialData = serializeProject(project as Project);

  return (
    <main className="px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
      <div className="mx-auto w-full max-w-5xl">
        <Link
          href="/dashboard/projects"
          className="inline-flex items-center gap-2 text-xs text-muted transition hover:text-foreground"
        >
          <span aria-hidden="true">←</span>
          Back to projects
        </Link>

        <div className="mb-8 mt-7">
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted">
            Content management
          </p>
          <h1 className="mt-2 font-display text-4xl font-semibold uppercase sm:text-5xl">
            Edit project
          </h1>
          <p className="mt-2 text-sm text-muted">{initialData.title}</p>
        </div>

        <ProjectForm
          mode="edit"
          initialData={initialData}
          submitLabel="Save changes"
        />
      </div>
    </main>
  );
}

function ProjectEditorLoading() {
  return (
    <main className="px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
      <div className="mx-auto w-full max-w-5xl">
        <p className="text-sm text-muted">Loading project...</p>
      </div>
    </main>
  );
}

export default function DashboardProjectEditorPage({
  params,
}: ProjectEditorPageProps) {
  return (
    <Suspense fallback={<ProjectEditorLoading />}>
      <ProjectEditorContent params={params} />
    </Suspense>
  );
}
