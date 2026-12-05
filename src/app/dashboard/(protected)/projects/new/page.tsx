import type { Metadata } from "next";
import Link from "next/link";

import ProjectForm from "@/features/projects/components/dashboard/ProjectForm";

export const metadata: Metadata = {
  title: "Create Project",
  description: "Add a new project to your portfolio.",
};

export default function DashboardProjectCreatePage() {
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

        <div className="mb-9 mt-7">
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted">
            Content management
          </p>

          <h1 className="mt-2 font-display font-semibold uppercase text-5xl sm:text-6xl tracking-wide">
            Add new project
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
            Add a project to your portfolio. You can save it as a draft and
            publish it whenever it is ready.
          </p>
        </div>

        <ProjectForm />
      </div>
    </main>
  );
}
