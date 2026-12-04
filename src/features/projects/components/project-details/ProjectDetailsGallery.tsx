"use client";

import { useCallback, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { ProjectImage } from "@/features/projects/types/project.types";
import ProjectSectionHeading from "./ProjectSectionHeading";
import { usePathname } from "next/navigation";
import { useAnalyticsConsent } from "@/features/analytics/components/AnalyticsConsentProvider";
import { trackAnalyticsEvent } from "@/features/analytics/utils/analytics-client.utils";

type ProjectDetailsGalleryProps = {
  images: ProjectImage[];
  title: string;
};

type GalleryInteraction = "next" | "previous" | "select";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-project-foreground";

export default function ProjectDetailsGallery({
  images,
  title,
}: ProjectDetailsGalleryProps) {
  const [active, setActive] = useState(0);
  const pathname = usePathname();
  const { consent } = useAnalyticsConsent();

  const projectSlug = pathname.split("/").filter(Boolean)[1] ?? null;

  const stripRef = useRef<HTMLUListElement>(null);
  const count = images.length;

  const go = useCallback(
    (next: number, interaction: GalleryInteraction) => {
      const index = (next + count) % count;

      // Don't record interactions that don't change the selected image.
      if (index === active) return;

      setActive(index);

      // Gallery interactions are Full-only analytics events.
      if (consent === "full" && projectSlug && index <= 100) {
        trackAnalyticsEvent(
          "project_gallery_interaction",
          {
            projectSlug,
            imageIndex: index,
            interaction,
          },
          consent,
        );
      }

      const strip = stripRef.current;
      const thumb = strip?.children[index] as HTMLElement | undefined;

      if (!strip || !thumb) return;

      const isDesktop = window.matchMedia("(min-width: 1024px)").matches;

      if (isDesktop) {
        strip.scrollTo({
          top: thumb.offsetTop - (strip.clientHeight - thumb.clientHeight) / 2,
          behavior: "smooth",
        });
      } else {
        strip.scrollTo({
          left: thumb.offsetLeft - (strip.clientWidth - thumb.clientWidth) / 2,
          behavior: "smooth",
        });
      }
    },
    [count, active, consent, projectSlug],
  );

  if (count === 0) return null;

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      go(active + 1, "next");
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(active - 1, "previous");
    } else if (event.key === "Home") {
      event.preventDefault();
      go(0, "select");
    } else if (event.key === "End") {
      event.preventDefault();
      go(count - 1, "select");
    }
  };

  return (
    <section className="scroll-mt-20 h-dhv py-24 sm:py-32 px-5 sm:px-8 lg:px-12 bg-[#151518]">
      <div className="max-w-7xl mx-auto">
        <ProjectSectionHeading
          supportText="02 / Product showcase"
          supportClassName="text-[var(--project-accent)]"
          heading={
            <>
              A closer look
              <br />
              at the product.
            </>
          }
          headingClassName="text-white"
        />

        <div
          role="group"
          aria-roledescription="carousel"
          aria-label={`${title} screens`}
          className="w-full"
        >
          <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_clamp(8rem,18%,14rem)] lg:gap-5">
            {/* Main stage */}
            <div className="flex flex-col justify-between min-w-0">
              <div
                tabIndex={0}
                onKeyDown={onKeyDown}
                className={cn(
                  "relative aspect-4/3 sm:aspect-video w-full h-full rounded-2xl lg:rounded-3xl overflow-hidden",
                  focusRing,
                )}
              >
                {images.map((image, index) => {
                  const isActive = index === active;

                  return (
                    <Image
                      key={`${image.publicId}-${index}`}
                      src={image.url}
                      alt={image.alt}
                      fill
                      sizes="(min-width: 1024px) 80vw, 100vw"
                      aria-hidden={!isActive}
                      className={cn(
                        "object-cover transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none",
                        isActive
                          ? "scale-100 opacity-100"
                          : "pointer-events-none scale-[1.03] opacity-0",
                      )}
                    />
                  );
                })}

                {count > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => go(active - 1, "previous")}
                      aria-label="Previous screen"
                      className={cn(
                        "absolute inset-s-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white hover:bg-muted backdrop-blur-lg transition-transform hover:scale-105 md:size-12 cursor-pointer",
                        focusRing,
                      )}
                    >
                      <ChevronLeft
                        aria-hidden="true"
                        className="size-5 md:size-7"
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => go(active + 1, "next")}
                      aria-label="Next screen"
                      className={cn(
                        "absolute inset-e-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white hover:bg-muted backdrop-blur-lg transition-transform hover:scale-105 md:size-12 cursor-pointer",
                        focusRing,
                      )}
                    >
                      <ChevronRight
                        aria-hidden="true"
                        className="size-5 md:size-7"
                      />
                    </button>
                  </>
                )}

                <p className="absolute bottom-4 inset-e-4 shrink-0 py-1 px-2 text-xs md:text-base bg-white backdrop-blur-2xl tabular-nums border border-muted dropshadow-2xl rounded-2xl">
                  {active + 1} of {count}
                </p>
              </div>

              {/* Caption */}
              <div className="mt-4 flex items-start justify-between gap-6 px-1 text-xs text-muted md:text-sm">
                <p aria-live="polite" className="max-w-[90ch] leading-relaxed">
                  {images[active].alt}
                </p>
              </div>
            </div>

            {/* Thumbnails */}
            {count > 1 && (
              <ul
                ref={stripRef}
                className={cn(
                  "flex lg:flex-col gap-3 min-w-0 lg:max-h-168 pb-3 lg:pb-1 snap-x lg:snap-y snap-mandatory overflow-x-auto lg:overflow-x-hidden lg:overflow-y-auto",
                )}
              >
                {images.map((image, index) => {
                  const isActive = index === active;

                  return (
                    <li
                      key={`${image.publicId}-thumb-${index}`}
                      className="w-[30%] shrink-0 snap-center sm:w-44 lg:w-full lg:snap-start"
                    >
                      <button
                        type="button"
                        onClick={() => go(index, "select")}
                        aria-label={`Show screen ${index + 1} of ${count}`}
                        aria-current={isActive ? "true" : undefined}
                        className={cn(
                          "relative block aspect-4/3 w-full overflow-hidden rounded-lg border border-p-fg/10 transition-opacity cursor-pointer",
                          isActive
                            ? "opacity-100 ring-2 ring-p-fg ring-offset-2 ring-offset-p-bg"
                            : "opacity-60 hover:opacity-100",
                          focusRing,
                        )}
                      >
                        <Image
                          src={image.url}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 220px, 176px"
                          className="object-cover"
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
