import { SerializedProject } from "@/features/projects/types/project.types";
import Image from "next/image";
import ProjectDetailsLinks from "./ProjectDetailsLinks";
import ProjectSectionHeading from "./ProjectSectionHeading";

type ProjectDetailsOverview = {
  project: SerializedProject;
};

function ProjectDetailsOverview({ project }: ProjectDetailsOverview) {
  const { overview, technologies, keyHighlights, links } = project;

  return (
    <section
      id="overview"
      className="scroll-mt-20 space-y-6 md:space-y-8 px-5 py-22 sm:px-8 sm:py-32 lg:px-12 bg-[var(--project-accent)]"
    >
      <ProjectSectionHeading
        supportText="01 / Overview"
        supportClassName="text-[var(--project-primary)]"
        heading={
          <>
            A closer look
            <br />
            at the bigger picture.
          </>
        }
        headingClassName="text-[var(--project-contrast)]"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {project.thumbnail && (
          <div className="group relative w-full h-81.25 lg:h-110 rounded-md overflow-hidden">
            <Image
              src={project?.thumbnail?.url}
              alt={project?.thumbnail?.alt}
              fill
              className="object-cover transition-transform duration-normal"
            />
          </div>
        )}

        <div className="space-y-12">
          <div className="">
            <p className="text-lg sm:text-xl text-[var(--project-contrast)] leading-[1.9]">
              {overview}
            </p>
          </div>

          <div className="w-full h-px bg-[var(--project-contrast)]" />
          <div className="space-y-6">
            <ProjectSectionHeading
              variant="compact"
              heading={
                <>
                  The tools behind
                  <br />
                  the experience.
                </>
              }
              headingClassName="text-[var(--project-contrast)]"
            />

            <div className="flex flex-wrap gap-2">
              {technologies.map((technology) => (
                <span
                  key={technology}
                  className="py-2.5 px-4 text-xs sm:text-sm text-[var(--project-contrast)] hover:text-[var(--project-accent)] hover:bg-[var(--project-contrast)] border border-white/15 hover:border-[var(--project-contrast)] rounded-full"
                >
                  {technology}
                </span>
              ))}
            </div>
          </div>

          <div className="w-full h-px bg-[var(--project-contrast)]" />
          <div className="">
            {keyHighlights.length > 0 && (
              <div>
                <ProjectSectionHeading
                  variant="compact"
                  // heading="Project highlights"
                  heading={
                    <>
                      The details that
                      <br />
                      make a difference.
                    </>
                  }
                  headingClassName="text-[var(--project-contrast)]"
                />

                <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
                  {keyHighlights.map((highlight, index) => (
                    <div key={highlight} className="flex gap-4">
                      <span className="pt-0.5 text-xs tabular-nums text-[var(--project-primary)]">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <p className="text-sm leading-7 text-[var(--project-contrast)]">
                        {highlight}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-end mt-14 md:mt-18">
        <ProjectDetailsLinks
          links={links}
          projectSlug={project.slug}
          variant="chip"
        />
      </div>
    </section>
  );
}

export default ProjectDetailsOverview;
