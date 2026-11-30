import { SerializedProject } from "@/features/projects/types/project.types";
import ProjectSectionHeading from "./ProjectSectionHeading";

type ProjectDetailsFeaturesProps = {
  project: SerializedProject;
};
function ProjectDetailsFeatures({ project }: ProjectDetailsFeaturesProps) {
  const { features } = project;

  return (
    <section
      id="features"
      className="scroll-mt-20 py-24 sm:py-32 px-5 sm:px-8 lg:px-12 bg-[var(--project-accent)]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl mb-16">
          <ProjectSectionHeading
            supportText="03 / Features"
            supportClassName="text-[var(--project-primary)]"
            heading={
              <>
                Built around
                <br />
                the details.
              </>
            }
            headingClassName="text-[var(--project-contrast)]"
          />

          <p className="max-w-lg mt-6 text-base text-[var(--project-foreground)] leading-8">
            A closer look at the key features and thoughtful details that shape
            the experience, address user needs, and bring each project to life.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 bg-white rounded-2xl">
          {features.map((feature, index) => (
            <article
              key={feature.title}
              className="group border-b p-6 border-[var(--project-accent)] last:border-b-0 sm:[&:nth-last-child(-n+2)]:border-b-0 sm:[&:nth-child(odd)]:border-r transition-all duration-normal"
            >
              <div className="flex items-center justify-center w-10 h-10 mb-8 text-lg text-[var(--project-accent)] bg-[var(--project-background)] group-hover:scale-110 rounded-xl transition-transform duration-normal">
                <span aria-hidden="true">
                  {["◫", "▦", "◷", "◉", "↗", "◌", "⌘", "✳", "▣"][index] ?? "✳"}
                </span>
              </div>

              <h4 className="font-semibold text-base text-[var(--project-accent)] tracking-tight">
                {feature.title}
              </h4>

              <p className="mt-3 text-sm text-[#2b2b2b] leading-7">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ProjectDetailsFeatures;
