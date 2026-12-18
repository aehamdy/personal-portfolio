"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

import Container from "@/components/layout/Container";
import { ActionLink } from "@/components/ui/ActionLink";
import ROUTES from "@/config/routes";

gsap.registerPlugin(ScrollTrigger, SplitText);

type AboutProps = {
  about: {
    heading: string;
    paragraphs: string[];
  };
  actionLink?: boolean;
};

// Every element gets its own trigger, and the animation restarts each time it enters
const trigger = (el: Element, start = "top 88%") => ({
  trigger: el,
  start,
  toggleActions: "restart reset restart reset",
});

function AboutSection({ about, actionLink = false }: AboutProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const linkRef = useRef<HTMLDivElement>(null);
  const { heading, paragraphs } = about;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {});
    let cancelled = false;

    document.fonts.ready.then(() => {
      if (cancelled) return;

      ctx.add(() => {
        const headingEl = section.querySelector<HTMLElement>(
          "[data-about-heading]",
        );
        const lineEl = section.querySelector<HTMLElement>("[data-about-line]");
        const paragraphEls = gsap.utils.toArray<HTMLElement>(
          section.querySelectorAll("[data-about-paragraph]"),
        );

        // 1. Heading: letters rise out of a mask
        if (headingEl) {
          const split = SplitText.create(headingEl, {
            type: "lines,chars",
            mask: "lines",
          });

          gsap.from(split.chars, {
            yPercent: 120,
            rotate: 8,
            duration: 1.2,
            ease: "expo.out",
            stagger: 0.025,
            scrollTrigger: trigger(headingEl),
          });
        }

        // 2. Divider line draws itself
        if (lineEl) {
          gsap.from(lineEl, {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 1.4,
            ease: "expo.inOut",
            scrollTrigger: trigger(lineEl, "top 92%"),
          });
        }

        // 3. Each paragraph animates on its own
        paragraphEls.forEach((p) => {
          const split = SplitText.create(p, { type: "lines", mask: "lines" });

          gsap.from(split.lines, {
            yPercent: 100,
            opacity: 0,
            skewY: 4,
            filter: "blur(8px)",
            duration: 1.2,
            ease: "expo.out",
            stagger: 0.08,
            scrollTrigger: trigger(p, "top 90%"),
          });
        });

        // 4. Link: pill wipe + pop, then a shine sweep
        const linkEl = linkRef.current;
        if (linkEl) {
          const shine = linkEl.querySelector<HTMLElement>("[data-link-shine]");

          const tl = gsap.timeline({
            scrollTrigger: trigger(linkEl, "top 95%"),
          });

          tl.from(linkEl, {
            clipPath: "inset(0% 100% 0% 0% round 9999px)",
            opacity: 0,
            y: 30,
            scale: 0.85,
            duration: 1,
            ease: "back.out(1.6)",
          });

          if (shine) {
            tl.fromTo(
              shine,
              { xPercent: -150, opacity: 1 },
              { xPercent: 500, duration: 1.1, ease: "power2.inOut" },
              "-=0.35",
            );
          }
        }
      });
    });

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, [actionLink]);

  return (
    <Container
      id="about"
      ariaLabelledby="about-heading"
      edges="secondary"
      className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full bg-accent"
    >
      <div ref={sectionRef} className="space-y-10 text-[#1c1c1c] pt-8">
        <div className="space-y-6">
          <p
            id="about-heading"
            data-about-heading
            className="uppercase font-semibold text-2xl lg:text-4xl leading-10 lg:leading-12"
          >
            {heading}
          </p>
          <span
            data-about-line
            aria-hidden="true"
            className="block h-px w-full bg-foreground/30"
          />
        </div>

        <div className="flex flex-col gap-6 text-lg lg:text-xl">
          {paragraphs.map((item, idx) => (
            <p key={idx} data-about-paragraph className="leading-8">
              {item}
            </p>
          ))}
        </div>
      </div>

      {actionLink && (
        <div
          ref={linkRef}
          className="relative mt-6 w-fit self-start overflow-hidden rounded-full"
        >
          <ActionLink href={ROUTES.about} label="About" variant="primary" />
          <span
            data-link-shine
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-linear-to-r from-transparent via-white/40 to-transparent"
          />
        </div>
      )}
    </Container>
  );
}

export default AboutSection;
