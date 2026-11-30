import { SerializedProject } from "@/features/projects/types/project.types";
import ProjectSectionHeading from "./ProjectSectionHeading";

type ProjectDetailsEngineeringProps = {
  project: SerializedProject;
};

function ProjectDetailsEngineering({
  project,
}: ProjectDetailsEngineeringProps) {
  const { challenges } = project;

  return (
    <section
      id="engineering"
      className="scroll-mt-20 py-24 sm:py-32 px-5 sm:px-8 lg:px-12 bg-[#f0eeeb]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl mb-16">
          <ProjectSectionHeading
            supportText="04 / Engineering"
            supportClassName="text-[var(--project-accent)]"
            heading={
              <>
                Challenges worth
                <br />
                solving.
              </>
            }
            headingClassName="text-[#1b1c1e]"
          />

          <p className="mt-6 text-base text-[#77727f] leading-8">
            Every project comes with its own set of challenges. This section
            highlights the problems encountered along the way, the decisions
            made, and the solutions that helped bring the final experience
            together.
          </p>
        </div>

        <div className="space-y-6">
          {challenges.map((challenge, index) => (
            <article
              key={`${challenge.problem}-${index}`}
              className="bg-white border border-[#e9e6e2] rounded-2xl overflow-hidden"
            >
              <div className="grid lg:grid-cols-2">
                <div className="p-7 sm:p-10 lg:p-12">
                  <div className="flex items-center gap-3 mb-8">
                    <span className="flex items-center justify-center w-8 h-8 font-semibold text-xs text-[#77727f] bg-[#f1eff5] rounded-full">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span className="uppercase font-semibold text-xs text-[#96919d] tracking-[0.16em]">
                      The challenge
                    </span>
                  </div>

                  <p className="text-base text-[#625e69] leading-[1.9]">
                    {challenge.problem}
                  </p>
                </div>

                <div className="relative p-7 sm:p-10 lg:p-12 bg-[var(--project-background)]">
                  <div className="flex items-center gap-3 mb-8">
                    <span className="flex items-center justify-center w-8 h-8 font-semibold text-sm text-[var(--project-accent)] bg-white rounded-full">
                      ✓
                    </span>

                    <span className="font-semibold uppercase text-xs text-[var(--project-secondary)] tracking-[0.16em]">
                      The solution
                    </span>
                  </div>

                  <p className="text-base text-[var(--project-foreground)] leading-[1.9]">
                    {challenge.solution}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ProjectDetailsEngineering;
