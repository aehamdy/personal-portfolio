"use client";

import { CSSProperties, useEffect, useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import TextRoll from "@/components/animations/TextRoll";
import { ActionLink } from "@/components/ui/ActionLink";
import ROUTES from "@/config/routes";
import { SerializedProject } from "@/features/projects/types/project.types";
import { formatDate } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import ProjectDetailsLinks from "./ProjectDetailsLinks";

gsap.registerPlugin(SplitText);

type ProjectDetailsHeroProps = {
  project: SerializedProject;
};

// The page-transition stripes take about 0.7s to uncover the screen
const START_DELAY = 0.7;

function ProjectDetailsHero({ project }: ProjectDetailsHeroProps) {
  const rootRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const { title, summary, role, type, duration, publishedAt } = project;

  const date = formatDate(publishedAt);

  const metadata = [
    { id: 1, title: "Role", desc: role },
    {
      id: 2,
      title: "Published",
      desc: date ? `${date.month} ${date.year}` : null,
    },
    { id: 3, title: "Type", desc: type },
    { id: 4, title: "Duration", desc: duration },
  ].filter((item) => item.desc);

  const projectStyle = {
    "--project-accent": project.colorTheme.accent,
    "--project-background": project.colorTheme.background,
    "--project-primaryForeground": project.colorTheme.primaryForeground,
    "--project-secondaryForeground": project.colorTheme.secondaryForeground,
    "--project-contrast": project.colorTheme.contrastForeground,
  } as CSSProperties;

  /* Entrance: title letters rise from behind a mask, the divider line draws
     across, then the back link, summary and meta blocks fade up in order. */
  useEffect(() => {
    const root = rootRef.current;
    const heading = titleRef.current;
    if (!root || !heading) return;

    const fades = gsap.utils.toArray<HTMLElement>("[data-hero-fade]", root);
    const line = root.querySelector<HTMLElement>("[data-hero-line]");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set([heading, ...fades], { autoAlpha: 1 });
      if (line) gsap.set(line, { scaleX: 1 });
      return;
    }

    let split: SplitText | undefined;

    const ctx = gsap.context(() => {
      split = SplitText.create(heading, { type: "words,chars" });
      gsap.set(heading, { autoAlpha: 1 });

      const tl = gsap.timeline({
        delay: START_DELAY,
        defaults: { ease: "power4.out" },
      });

      tl.from(split.chars, { yPercent: 115, duration: 1, stagger: 0.03 }, 0);

      if (line) {
        tl.fromTo(
          line,
          { scaleX: 0 },
          { scaleX: 1, duration: 1.2, ease: "power4.inOut" },
          0.3,
        );
      }

      tl.fromTo(
        fades,
        { autoAlpha: 0, y: 24 },
        { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08 },
        0.5,
      );
    }, root);

    return () => {
      ctx.revert();
      split?.revert();
    };
  }, []);

  return (
    <section
      ref={rootRef}
      style={projectStyle}
      className="relative h-dvh bg-surface"
    >
      <div className="flex flex-col justify-between max-w-7xl h-full mx-auto px-5 pb-8 pt-10 sm:px-8 sm:pb-12 sm:pt-16 lg:px-0 lg:pb-8 lg:pt-16">
        <div
          data-hero-fade
          className="invisible flex flex-wrap items-center justify-between gap-4 pt-10 sm:pt-6 lg:pt-0 text-muted"
        >
          <ActionLink
            href={`${ROUTES.projects}`}
            aria-label="Back to projects"
            variant="none"
            className="group inline-flex items-center gap-2 text-sm font-medium hover:text-[var(--project-accent)] transition-colors"
          >
            <Icon name="arrow-back" />

            <TextRoll>All projects</TextRoll>
          </ActionLink>

          <div className="hidden md:block">
            <ProjectDetailsLinks
              links={project.links}
              projectSlug={project.slug}
            />
          </div>
        </div>

        <div className="flex h-full flex-col items-center justify-center gap-6">
          {/* Title and summary */}
          <div className="flex flex-col items-center justify-center gap-6 w-full">
            {/* The wrapper masks the letters while they rise */}
            <div className="flex justify-center items-center gap-1 w-full text-[clamp(12.25rem,17vw,17rem)] text-[var(--project-accent)] overflow-hidden">
              <h1
                ref={titleRef}
                className="invisible w-full font-display uppercase text-center leading-[0.86]"
              >
                {title}
              </h1>
            </div>

            <p
              data-hero-fade
              className="invisible max-w-2xl text-balance text-center text-lg leading-relaxed text-[var(--project-secondaryForeground)] sm:text-xl sm:leading-relaxed"
            >
              {summary}
            </p>
          </div>
        </div>

        {/* Meta row with the divider line that draws itself */}
        <div className="relative flex justify-between items-center flex-wrap gap-6 w-full pt-8">
          <div
            data-hero-line
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-px origin-left bg-muted"
            style={{ transform: "scaleX(0)" }}
          />

          {metadata.map((item) => (
            <div key={item.id} data-hero-fade className="invisible">
              <p className="text-xs uppercase text-muted tracking-[0.16em]">
                {item.title}
              </p>
              <p className="mt-2 text-sm font-bold text-[var(--project-secondaryForeground)]">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ProjectDetailsHero;
