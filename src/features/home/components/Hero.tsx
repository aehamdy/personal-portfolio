"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { Heading } from "@/components/ui/heading";
import type { Profile } from "@/features/profile/types/profile.types";
import { foilFlip } from "./heroRoleStyles";
import SectionNoise from "@/components/ui/SectionNoise";

gsap.registerPlugin(SplitText, ScrambleTextPlugin);

export type HeroAnimationStyle =
  | "cinematic"
  | "mechanical"
  | "decode-scan"
  | "foil-flip";

type HeroProps = {
  profile: Profile;
  animationStyle?: HeroAnimationStyle;
};

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

// Matches the green used by the LetterGlitch background
const GLITCH_GREEN = "#61dca3";
// Letters and digits only, so the display font always has a glyph for them
const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

/** Locks every letter to its natural width so swapped glyphs never shift the line */
function lockCharWidths(chars: HTMLElement[]) {
  chars.forEach((char) => {
    if (!char.textContent?.trim()) return;
    const width = char.getBoundingClientRect().width;
    Object.assign(char.style, {
      display: "inline-block",
      width: `${width}px`,
      textAlign: "center",
    });
  });
}

export type StyleArgs = {
  timeline: gsap.core.Timeline;
  nameElement: HTMLElement;
  roleElement: HTMLElement;
  roleWrapper: HTMLElement;
  nameChars: HTMLElement[];
  roleChars: HTMLElement[];
  scanLine: HTMLElement | null;
  flare: HTMLElement | null;
  displacement: SVGFEDisplacementMapElement | null;
  turbulence: SVGFETurbulenceElement | null;
};

type StyleFn = (args: StyleArgs) => void;

/* ------------------------------------------------------------------ */
/* 1. CINEMATIC                                                        */
/* A title sequence: letters rise out of masks while the tracking      */
/* tightens and the camera slowly pushes in. When the title lands, an  */
/* anamorphic light streak flashes across it.                          */
/* ------------------------------------------------------------------ */

const cinematic: StyleFn = ({
  timeline,
  nameChars,
  roleChars,
  roleElement,
  roleWrapper,
  flare,
}) => {
  const all = [...nameChars, ...roleChars];
  const computed = getComputedStyle(roleElement).letterSpacing;
  const tracking = computed === "normal" ? "0px" : computed;

  gsap.set(all, { autoAlpha: 0 });

  timeline
    .fromTo(
      nameChars,
      { autoAlpha: 0, yPercent: 115, skewY: 6 },
      {
        autoAlpha: 1,
        yPercent: 0,
        skewY: 0,
        duration: 1,
        stagger: 0.03,
        ease: "expo.out",
      },
      "-=0.35",
    )
    .addLabel("title", "-=0.6")
    .fromTo(
      roleChars,
      { autoAlpha: 0, yPercent: 120, skewY: 8, filter: "blur(14px)" },
      {
        autoAlpha: 1,
        yPercent: 0,
        skewY: 0,
        filter: "blur(0px)",
        duration: 1.4,
        stagger: 0.05,
        ease: "expo.out",
      },
      "title",
    )
    // Tracking tightens as the letters arrive
    .fromTo(
      roleElement,
      { letterSpacing: "0.14em" },
      { letterSpacing: tracking, duration: 2, ease: "power3.out" },
      "title",
    )
    // Slow camera push-in
    .fromTo(
      roleWrapper,
      { scale: 1.08, transformOrigin: "50% 60%" },
      { scale: 1, duration: 2.6, ease: "power2.out" },
      "title",
    );

  if (flare) {
    timeline
      .fromTo(
        flare,
        { autoAlpha: 0, scaleX: 0 },
        { autoAlpha: 1, scaleX: 1, duration: 0.45, ease: "power2.out" },
        "title+=1",
      )
      .to(
        flare,
        { autoAlpha: 0, scaleX: 1.2, duration: 0.8, ease: "power2.in" },
        ">",
      );
  }

  timeline.add(() => {
    gsap.set(roleElement, { clearProps: "letterSpacing" });
    gsap.set(roleWrapper, { clearProps: "transform" });
    gsap.set(all, { clearProps: "filter,transform" });
  });
};

/* ------------------------------------------------------------------ */
/* 2. MECHANICAL                                                       */
/* Machined parts: letters slide in from above and below, converging   */
/* from the edges, while their rotation clicks into place in discrete  */
/* ratchet steps. A small clunk ripples across when they lock.         */
/* ------------------------------------------------------------------ */

const mechanical: StyleFn = ({ timeline, nameChars, roleChars }) => {
  const all = [...nameChars, ...roleChars];
  const direction = (index: number) => (index % 2 === 0 ? -1 : 1);

  gsap.set(all, { autoAlpha: 0, transformPerspective: 800 });

  timeline
    .fromTo(
      nameChars,
      { autoAlpha: 0, yPercent: (i: number) => direction(i) * 140 },
      {
        autoAlpha: 1,
        yPercent: 0,
        duration: 0.8,
        stagger: { each: 0.035, from: "edges" },
        ease: "power4.out",
      },
      "-=0.15",
    )
    .addLabel("parts", "-=0.3")
    .fromTo(
      roleChars,
      { autoAlpha: 0, yPercent: (i: number) => direction(i) * 160 },
      {
        autoAlpha: 1,
        yPercent: 0,
        duration: 1.1,
        stagger: { each: 0.05, from: "edges" },
        ease: "power4.out",
      },
      "parts",
    )
    // The rotation advances in discrete ratchet clicks
    .fromTo(
      roleChars,
      { rotationX: (i: number) => direction(i) * 90 },
      {
        rotationX: 0,
        duration: 1.1,
        stagger: { each: 0.05, from: "edges" },
        ease: "steps(7)",
      },
      "parts",
    )
    // Lock: a tiny clunk ripples from the edges to the centre
    .to(
      roleChars,
      {
        scale: 1.035,
        duration: 0.09,
        yoyo: true,
        repeat: 1,
        stagger: { each: 0.03, from: "edges" },
        ease: "power1.inOut",
      },
      ">-0.35",
    )
    .add(() => {
      gsap.set(all, { clearProps: "transform" });
    });
};

/* ------------------------------------------------------------------ */
/* 4. DECODE SCAN                                                      */
/* A scan line sweeps across the role. Each letter it reaches lights   */
/* up as a bright terminal block, scrambles through random glyphs,     */
/* then locks and the block fades away. A quick flicker verifies the   */
/* final line.                                                         */
/* ------------------------------------------------------------------ */

const decodeScan: StyleFn = ({
  timeline,
  nameChars,
  roleChars,
  nameElement,
  roleElement,
  roleWrapper,
  scanLine,
}) => {
  const all = [...nameChars, ...roleChars];

  lockCharWidths(all);
  gsap.set(all, { autoAlpha: 0 });

  const SCAN = 1.8;
  const SCRAMBLE = 0.6;
  const nameStart = timeline.duration() - 0.5;
  const roleStart = nameStart + 0.5;

  // Decodes each letter at the moment the scan reaches it
  const decode = (
    chars: HTMLElement[],
    box: HTMLElement,
    start: number,
    range: number,
  ) => {
    const bounds = box.getBoundingClientRect();

    chars.forEach((char) => {
      const finalText = char.textContent ?? "";
      if (!finalText.trim()) return;

      const rect = char.getBoundingClientRect();
      const progress = gsap.utils.clamp(
        0,
        1,
        (rect.left + rect.width / 2 - bounds.left) / bounds.width,
      );
      const at = start + progress * range;
      const finalColor = getComputedStyle(char).color;

      timeline
        .set(
          char,
          { autoAlpha: 1, backgroundColor: GLITCH_GREEN, color: "#050505" },
          at,
        )
        .to(
          char,
          {
            duration: SCRAMBLE,
            ease: "none",
            scrambleText: {
              text: finalText,
              chars: SCRAMBLE_CHARS,
              revealDelay: 0.15,
              speed: 0.6,
            },
          },
          at,
        )
        .to(
          char,
          {
            backgroundColor: "rgba(97,220,163,0)",
            color: finalColor,
            duration: 0.3,
            ease: "power2.out",
          },
          at + SCRAMBLE * 0.75,
        );
    });
  };

  decode(nameChars, nameElement, nameStart, 0.8);

  if (scanLine) {
    timeline
      .fromTo(
        scanLine,
        { x: 0, autoAlpha: 1 },
        {
          x: roleWrapper.clientWidth,
          duration: SCAN,
          ease: "none",
          immediateRender: false,
        },
        roleStart,
      )
      .to(scanLine, { autoAlpha: 0, duration: 0.25 }, roleStart + SCAN);
  }

  decode(roleChars, roleWrapper, roleStart, SCAN);

  // Verification flicker once everything has decoded
  timeline
    .to(
      roleElement,
      {
        opacity: 0.35,
        duration: 0.05,
        repeat: 3,
        yoyo: true,
        ease: "steps(1)",
      },
      roleStart + SCAN + SCRAMBLE,
    )
    .add(() => {
      gsap.set(all, { clearProps: "backgroundColor,color" });
      gsap.set(roleElement, { clearProps: "opacity" });
    });
};

const animations: Record<HeroAnimationStyle, StyleFn> = {
  cinematic,
  mechanical,
  "decode-scan": decodeScan,
  "foil-flip": foilFlip,
};

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */
export default function Hero({
  profile,
  animationStyle = "cinematic",
}: HeroProps) {
  const { role, firstName, lastName, tagline } = profile;
  const fullName = `${firstName} ${lastName}`;

  const heroRef = useRef<HTMLElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const nameWrapperRef = useRef<HTMLDivElement>(null);
  const roleWrapperRef = useRef<HTMLDivElement>(null);
  const scanLineRef = useRef<HTMLSpanElement>(null);
  const flareRef = useRef<HTMLSpanElement>(null);
  const displacementRef = useRef<SVGFEDisplacementMapElement>(null);
  const turbulenceRef = useRef<SVGFETurbulenceElement>(null);

  useLayoutEffect(() => {
    const hero = heroRef.current;

    if (!hero) return;

    let cancelled = false;
    let context: gsap.Context | undefined;
    let nameSplit: SplitText | undefined;
    let roleSplit: SplitText | undefined;

    const animateHero = () => {
      if (cancelled) return;

      const taglineElement = taglineRef.current;
      const nameElement = nameWrapperRef.current?.querySelector("h3");
      const roleElement = roleWrapperRef.current?.querySelector("h1");
      const roleWrapper = roleWrapperRef.current;

      if (!taglineElement || !nameElement || !roleElement || !roleWrapper) {
        return;
      }

      // The text starts hidden (see the `invisible` classes), so make sure
      // it is always revealed, whatever happens below.
      const revealText = () => {
        gsap.set([nameElement, roleElement], { visibility: "visible" });
      };

      // Reduced motion: show everything immediately, no animation.
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set([taglineElement, nameElement, roleElement], { autoAlpha: 1 });
        return;
      }

      // Only the cinematic style needs character masks.
      const useMasks = animationStyle === "cinematic";

      nameSplit = SplitText.create(nameElement, {
        type: "chars",
        ...(useMasks ? { mask: "chars" as const } : {}),
      });

      roleSplit = SplitText.create(roleElement, {
        type: "chars",
        ...(useMasks ? { mask: "chars" as const } : {}),
      });

      context = gsap.context(() => {
        const timeline = gsap.timeline({
          defaults: {
            ease: "power3.out",
          },
        });

        // Shared tagline entrance.
        gsap.set(taglineElement, {
          autoAlpha: 0,
          y: 14,
          filter: "blur(6px)",
        });

        timeline.to(taglineElement, {
          autoAlpha: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.75,
        });

        try {
          const build = animations[animationStyle] ?? animations["decode-scan"];

          build({
            timeline,
            nameElement,
            roleElement,
            roleWrapper,
            nameChars: nameSplit!.chars as HTMLElement[],
            roleChars: roleSplit!.chars as HTMLElement[],
            scanLine: scanLineRef.current,
            flare: flareRef.current,
            displacement: displacementRef.current,
            turbulence: turbulenceRef.current,
          });
        } catch (error) {
          // Never leave the hero blank if an animation fails
          console.error("[Hero] animation failed", error);
          timeline.clear();
          gsap.set([taglineElement, nameElement, roleElement], {
            autoAlpha: 1,
            clearProps: "filter,transform",
          });
        }

        revealText();
      }, hero);
    };

    document.fonts.ready.then(animateHero);

    return () => {
      cancelled = true;

      context?.revert();

      nameSplit?.revert();
      roleSplit?.revert();
    };
  }, [animationStyle]);

  return (
    <section
      ref={heroRef}
      className="relative flex justify-center w-full h-dvh mx-auto overflow-hidden"
    >
      {/* Water ripple filter used by the liquid-wave style */}
      <svg
        aria-hidden="true"
        focusable="false"
        className="pointer-events-none absolute size-0"
      >
        <defs>
          <filter
            id="hero-liquid"
            x="-10%"
            y="-20%"
            width="120%"
            height="140%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              ref={turbulenceRef}
              type="fractalNoise"
              baseFrequency="0.035"
              numOctaves={2}
              seed={4}
              result="noise"
            />
            <feDisplacementMap
              ref={displacementRef}
              in="SourceGraphic"
              in2="noise"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <div className="absolute top-20 flex flex-col justify-between items-center w-full md:w-[96%] lg:w-[90%] h-full p-8 md:p-12 border-4 border-accent rounded-5xl overflow-hidden">
        <div className="flex flex-col justify-between items-center gap-20 w-full z-5">
          <div className="flex flex-col-reverse md:flex-col justify-between items-center gap-20 w-full z-5">
            <p
              ref={taglineRef}
              className="invisible w-full lg:w-1/2 uppercase font-light text-[0.8125rem] text-center text-muted"
            >
              {tagline}
            </p>

            <div className="flex flex-col items-center gap-6 md:gap-3 mt-28 md:mt-0">
              <div ref={nameWrapperRef}>
                <Heading
                  as="h3"
                  weight="bold"
                  className="invisible uppercase text-[7vh] md:text-[10vh] lg:text-[12vh] tracking-wide bg-background/10 backdrop-blur-xs rounded-full"
                >
                  {fullName}
                </Heading>
              </div>

              <div ref={roleWrapperRef} className="relative w-full">
                <Heading
                  data-cursor="invert"
                  as="h1"
                  weight="bold"
                  className="invisible uppercase text-center text-[16vh] md:text-[26vh] lg:text-[35vh] text-accent tracking-wide"
                >
                  {role}
                </Heading>

                {/* Vertical scan line, used by decode-scan */}
                <span
                  ref={scanLineRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-0 left-0 z-10 w-0.5 bg-accent shadow-[0_0_18px_var(--accent)] opacity-0"
                />

                {/* Horizontal anamorphic streak, used by cinematic */}
                <span
                  ref={flareRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-1/2 z-10 h-px origin-center bg-accent shadow-[0_0_40px_6px_var(--accent)] opacity-0"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Grid Background */}
        <SectionNoise />
      </div>
    </section>
  );
}
