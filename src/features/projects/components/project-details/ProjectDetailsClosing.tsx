import TextRoll from "@/components/animations/TextRoll";
import { useAnalyticsConsent } from "@/features/analytics/components/AnalyticsConsentProvider";
import { trackAnalyticsEvent } from "@/features/analytics/utils/analytics-client.utils";
import { SerializedProject } from "@/features/projects/types/project.types";

type ProjectDetailsClosingProps = {
  project: SerializedProject;
};

function ProjectDetailsClosing({ project }: ProjectDetailsClosingProps) {
  const { consent } = useAnalyticsConsent();
  const { title, links } = project;

  function handleExternalLinkClick(url: string) {
    if (consent !== "full") return;

    trackAnalyticsEvent(
      "external_link_click",
      {
        destinationHost: new URL(url).hostname,
        linkType: "live_demo",
      },
      consent,
    );
  }

  return (
    <section className="w-full px-5 pb-10 sm:px-8 lg:px-12 bg-[var(--project-background)]">
      <div className="mx-auto overflow-hidden rounded-[2rem] px-7 py-16 sm:px-12 sm:py-20 lg:px-20 lg:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-6 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--project-accent)]">
            Have a closer look
          </p>

          <h2 className="text-4xl font-semibold leading-[1.05] tracking-[-0.06em] text-[var(--project-foreground)] sm:text-6xl">
            Experience {title}
            <span className="text-[var(--project-accent)]">.</span>
          </h2>

          <p className="mx-auto mt-6 max-w-lg text-sm leading-8 text-[var(--project-secondary)]">
            Explore the application and see how the different features work
            together in one productivity workspace.
          </p>

          {links.liveDemo && (
            <a
              href={links.liveDemo}
              target="_blank"
              rel="noreferrer"
              className="group mt-9 inline-flex items-center gap-4 rounded-full bg-[var(--project-foreground)] px-7 py-4 text-sm font-medium text-white transition-all hover:-translate-y-1 hover:shadow-xl"
              onClick={() => handleExternalLinkClick(links.liveDemo!)}
            >
              <TextRoll>Explore the live project</TextRoll>
              <span className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1">
                ↗
              </span>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

export default ProjectDetailsClosing;
