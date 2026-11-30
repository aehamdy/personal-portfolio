import Image from "next/image";
import { Icon } from "@/components/ui/icon";
import TextRoll from "@/components/animations/TextRoll";
import ROUTES from "@/config/routes";
import type { SerializedProject } from "@/features/projects/types/project.types";
import TransitionLink from "@/components/ui/TransitionLink";

type ProjectNavigationItem = Pick<
  SerializedProject,
  "title" | "slug" | "thumbnail"
>;

type NavigationVariant = "immersive" | "editorial" | "minimal";

type ProjectDetailsNavigationProps = {
  previousProject?: ProjectNavigationItem | null;
  nextProject?: ProjectNavigationItem | null;
  variant?: NavigationVariant;
};

type NavigationCardProps = {
  project: ProjectNavigationItem;
  direction: "previous" | "next";
  variant: NavigationVariant;
};

function NavigationCard({ project, direction, variant }: NavigationCardProps) {
  const isPrevious = direction === "previous";
  const label = isPrevious ? "Previous project" : "Next project";
  const arrow = isPrevious ? "arrow-back" : "arrow-forward";
  const href = `${ROUTES.projects}/${project.slug}`;

  if (variant === "immersive") {
    return (
      <TransitionLink
        href={`${ROUTES.projects}/${project.slug}`}
        aria-label={`${isPrevious ? "Previous" : "Next"} project: ${project.title}`}
        className={`group relative grid grid-cols-[1fr_auto] md:grid-cols-[11rem_1fr_auto] items-center gap-x-4 gap-y-3 py-8 sm:py-10 md:gap-x-8 md:py-14`}
      >
        {/* Label: its own row on mobile, its own column on desktop */}
        <span className="col-span-2 md:col-span-1 font-medium text-sm text-[var(--project-secondary)]">
          {isPrevious ? "Previous project" : "Next project"}
        </span>

        <h3 className="uppercase font-display text-[clamp(2.75rem,10vw,8.5rem)] leading-[0.9] transition-transform duration-slow ease-out group-hover:translate-x-3 motion-reduce:transition-none">
          <TextRoll hoverText="View project">{project.title}</TextRoll>
        </h3>

        <span className="flex items-center gap-4">
          {/* Touch screens have no hover, so the preview is always visible there */}
          {project.thumbnail && (
            <span className="relative block size-14 overflow-hidden rounded-2xl sm:size-16 md:hidden">
              <Image
                src={project.thumbnail.url}
                alt=""
                fill
                sizes="64px"
                className="object-cover"
              />
            </span>
          )}

          <span
            aria-hidden="true"
            className="grid size-12 place-items-center rounded-full border border-current/30 transition-colors duration-300 group-hover:border-transparent group-hover:bg-[var(--project-accent)] group-hover:text-[var(--project-contrast,#ffffff)] md:size-16"
          >
            <Icon name={isPrevious ? "arrow-back" : "arrow-forward"} />
          </span>
        </span>

        {/* Desktop only: a tilted preview pops out on hover */}
        {project.thumbnail && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-28 top-1/2 z-10 hidden aspect-[4/3] w-64 -translate-y-1/2 rotate-3 scale-90 overflow-hidden rounded-3xl opacity-0 shadow-2xl transition duration-500 ease-out group-hover:rotate-0 group-hover:scale-100 group-hover:opacity-100 motion-reduce:transition-none md:block lg:right-32 lg:w-80"
          >
            <Image
              src={project.thumbnail.url}
              alt=""
              fill
              sizes="320px"
              className="object-cover"
            />
          </span>
        )}
      </TransitionLink>
    );
  }

  if (variant === "editorial") {
    return (
      <TransitionLink
        href={href}
        aria-label={`${label}: ${project.title}`}
        className="group relative flex items-center justify-between gap-4 min-h-47.5 sm:min-h-57.5 p-5 sm:p-7 border bg-[var(--project-background)] rounded-2xl transition-colors duration-slow overflow-hidden"
      >
        <div className="relative z-10 min-w-0 max-w-[68%]">
          <p className="mb-5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--project-secondary)] sm:text-xs">
            {isPrevious ? <Icon name="arrow-back" /> : null}
            {label}
          </p>

          <h3 className="font-display text-[clamp(2rem,4vw,3.5rem)] uppercase leading-[0.9] text-[var(--project-foreground)] group-hover:text-[var(--project-accent)] transition-colors duration-normal">
            <TextRoll hoverText="View project">{project.title}</TextRoll>
          </h3>
        </div>

        {project.thumbnail && (
          <div className="absolute bottom-0 right-0 top-0 w-[36%] overflow-hidden sm:w-[38%]">
            <Image
              src={project.thumbnail.url}
              alt=""
              fill
              sizes="(max-width: 767px) 38vw, 20vw"
              className="object-cover opacity-75 transition-all duration-700 group-hover:scale-105 group-hover:opacity-100"
            />
            <div className="absolute inset-0 bg-linear-to-r from-[var(--project-background)] via-transparent to-transparent" />
          </div>
        )}

        <span className="absolute bottom-5 right-5 z-10 flex size-9 items-center justify-center rounded-full bg-[var(--project-accent)] text-[var(--project-contrast)] transition-transform duration-300 group-hover:scale-110 sm:bottom-7 sm:right-7 sm:size-11">
          <Icon name={arrow} />
        </span>
      </TransitionLink>
    );
  }

  // Minimal
  return (
    <TransitionLink
      href={href}
      aria-label={`${label}: ${project.title}`}
      className={`group relative flex items-stretch ${isPrevious ? "flex-row" : "flex-row-reverse"} justify-between min-h-37.5 sm:min-h-42.5 text-foreground bg-surface-elevated rounded-2xl transition-colors duration-normal overflow-hidden`}
    >
      {/* Project information */}
      <div
        className={`
    relative flex flex-1 min-w-0 ${!isPrevious ? "justify-end text-right" : "justify-start text-left"} items-end py-4 lg:px-5 px-3 sm:px-4 sm:py-6 z-10`}
      >
        <div className="min-w-0">
          <p
            className={`
        flex items-center gap-1.5 sm:gap-2 mb-2 sm:mb-3 font-semibold uppercase text-[9px] sm:text-xs
        tracking-[0.12em] sm:tracking-[0.16em]
        ${!isPrevious ? "flex-row-reverse" : ""}
      `}
          >
            <Icon name={arrow} />
            {label}
          </p>

          <h3 className="font-display text-[clamp(1.5rem,4vw,4.5rem)] uppercase leading-[0.9] transition-colors duration-normal">
            <TextRoll hoverText="View project">{project.title}</TextRoll>
          </h3>
        </div>
      </div>

      {/* Project thumbnail */}
      <div className="relative shrink-0 self-stretch w-[38%] sm:w-[40%] overflow-hidden">
        {project.thumbnail && (
          <Image
            src={project.thumbnail.url}
            alt=""
            fill
            sizes="(max-width: 639px) 38vw, (max-width: 1023px) 20vw, 260px"
            className="object-cover group-hover:scale-110 transition-transform duration-slow"
          />
        )}
      </div>
    </TransitionLink>
  );
}

export default function ProjectDetailsNavigation({
  previousProject,
  nextProject,
  variant = "minimal",
}: ProjectDetailsNavigationProps) {
  if (!previousProject && !nextProject) return null;

  return (
    <section className="pt-16 sm:pt-24 pb-10 sm:pb-14 px-3 sm:px-8 lg:px-12 text-foreground bg-surface">
      <div>
        {/* Section heading */}
        <div className="flex items-start justify-between gap-4 mb-7 sm:mb-12">
          <TransitionLink
            href={ROUTES.projects}
            className="group inline-flex items-center shrink-0 gap-1.5 sm:gap-2 pb-1 font-semibold uppercase text-[10px] sm:text-xs tracking-wider transition-colors"
          >
            <Icon
              name="arrow-back"
              className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-normal"
            />

            <TextRoll>All projects</TextRoll>
          </TransitionLink>

          <div>
            <p className="mb-2 sm:mb-3 font-semibold uppercase text-[10px] sm:text-xs tracking-[0.16em] sm:tracking-[0.18em]">
              Keep exploring
            </p>

            <h2 className="font-display uppercase text-3xl sm:text-5xl lg:text-6xl leading-none">
              More projects
            </h2>
          </div>
        </div>

        {/* Navigation cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5 lg:gap-6">
          {previousProject ? (
            <NavigationCard
              project={previousProject}
              direction="previous"
              variant={variant}
            />
          ) : (
            <div />
          )}

          {nextProject ? (
            <NavigationCard
              project={nextProject}
              direction="next"
              variant={variant}
            />
          ) : (
            <div />
          )}
        </div>
      </div>
    </section>
  );
}
