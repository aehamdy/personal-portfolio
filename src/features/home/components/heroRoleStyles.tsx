import gsap from "gsap";

import type { StyleArgs } from "./Hero";

type StyleFn = (args: StyleArgs) => void;

/** Width of the text itself (the heading element spans the whole container) */
function measureText(element: HTMLElement) {
  const range = document.createRange();
  range.selectNodeContents(element);
  return range.getBoundingClientRect();
}

/* ------------------------------------------------------------------ */
/* 1. TICKER LOCK                                                      */
/* The role arrives as a fast-moving ticker: copies of the title       */
/* stream in from the left, leaning into the motion, then brake hard   */
/* and lock onto the real heading. The name travels the other way.     */
/* ------------------------------------------------------------------ */

export const tickerLock: StyleFn = ({
  timeline,
  nameElement,
  roleElement,
  roleWrapper,
}) => {
  const COPIES = 2;

  const textWidth = measureText(roleElement).width;
  const gap = parseFloat(getComputedStyle(roleElement).fontSize) * 0.25;
  const step = textWidth + gap;
  const travel = COPIES * step;

  // Copies of the heading, lined up to the left of the real one
  const clones = Array.from({ length: COPIES }, () => {
    const clone = roleElement.cloneNode(true) as HTMLElement;
    clone.setAttribute("aria-hidden", "true");
    Object.assign(clone.style, {
      position: "absolute",
      top: "0",
      left: "0",
      width: "100%",
      visibility: "visible",
    });
    roleWrapper.appendChild(clone);
    return clone;
  });

  const strip = [roleElement, ...clones];
  const finalX = (index: number) => -index * step;

  // The name comes in from the right, the opposite way
  const nameAt = timeline.duration() - 0.3;
  timeline.fromTo(
    nameElement,
    { x: window.innerWidth * 0.35, skewX: 14, opacity: 0 },
    { x: 0, skewX: 0, opacity: 1, duration: 1.6, ease: "expo.out" },
    nameAt,
  );

  const roleAt = nameAt + 0.2;
  timeline
    .fromTo(
      strip,
      {
        x: (index: number) => finalX(index) - travel,
        skewX: -22,
        filter: "blur(8px)",
      },
      {
        x: (index: number) => finalX(index),
        skewX: 0,
        filter: "blur(0px)",
        duration: 2.4,
        ease: "expo.out",
      },
      roleAt,
    )
    // The copies dissolve as the motion slows
    .to(clones, { opacity: 0, duration: 0.7, ease: "power2.in" }, roleAt + 1.1)
    .add(() => {
      clones.forEach((clone) => clone.remove());
      gsap.set([roleElement, nameElement], {
        clearProps: "transform,filter,opacity",
      });
    });
};

/* ------------------------------------------------------------------ */
/* 2. FOIL FLIP                                                        */
/* Letters flip into place in 3D like cards turning over, while a      */
/* holographic band of green, white and violet sweeps across them      */
/* like light catching foil. It makes one pass forward, then returns.  */
/* ------------------------------------------------------------------ */

export const foilFlip: StyleFn = ({
  timeline,
  nameChars,
  roleChars,
  roleElement,
}) => {
  const textBox = measureText(roleElement);
  const width = textBox.width;

  // Transparent everywhere except the band; the accent colour sits underneath
  const BAND =
    "linear-gradient(105deg, transparent 0%, transparent 30%, #61dca3 36%, #ffffff 42%, #b18cff 48%, transparent 54%, transparent 100%)";
  const PROPERTIES = [
    "color",
    "background-color",
    "background-image",
    "background-size",
    "background-repeat",
    "background-position",
    "background-clip",
    "-webkit-background-clip",
  ];

  const letters = roleChars.filter((char) => char.textContent?.trim());

  // Every letter shows its own slice of one shared gradient, so the band
  // looks continuous across the whole word.
  letters.forEach((char) => {
    const left = char.getBoundingClientRect().left - textBox.left;
    Object.assign(char.style, {
      color: "transparent",
      backgroundColor: "var(--accent)",
      backgroundImage: BAND,
      backgroundSize: `${width * 3}px 100%`,
      backgroundRepeat: "no-repeat",
      backgroundPosition: `calc(var(--foil) - ${left}px) 0`,
      backgroundClip: "text",
      webkitBackgroundClip: "text",
    });
  });

  gsap.set(roleChars, { autoAlpha: 0, transformPerspective: 900 });
  gsap.set(roleElement, { "--foil": `${-1.5 * width}px` });

  const nameAt = timeline.duration() - 0.3;
  timeline.fromTo(
    nameChars,
    { autoAlpha: 0, yPercent: 80 },
    {
      autoAlpha: 1,
      yPercent: 0,
      duration: 0.9,
      stagger: 0.03,
      ease: "power4.out",
    },
    nameAt,
  );

  const roleAt = nameAt + 0.3;
  timeline
    .fromTo(
      roleChars,
      { autoAlpha: 0, rotationY: 80, yPercent: 20 },
      {
        autoAlpha: 1,
        rotationY: 0,
        yPercent: 0,
        duration: 1.1,
        stagger: { each: 0.05, from: "start" },
        ease: "power4.out",
      },
      roleAt,
    )
    // The band sweeps across, then comes back
    .to(
      roleElement,
      { "--foil": `${0.1 * width}px`, duration: 1.7, ease: "power2.inOut" },
      roleAt + 0.3,
    )
    .to(
      roleElement,
      { "--foil": `${-1.5 * width}px`, duration: 1.3, ease: "power2.inOut" },
      ">+0.25",
    )
    // Hand the letters back to normal styling
    .add(() => {
      letters.forEach((char) =>
        PROPERTIES.forEach((property) => char.style.removeProperty(property)),
      );
      roleElement.style.removeProperty("--foil");
      gsap.set(roleChars, { clearProps: "transform" });
    });
};

/* ------------------------------------------------------------------ */
/* 3. SLICE SLIDE                                                      */
/* The role is cut into horizontal slices. They fly in from opposite   */
/* sides, leaning into the motion, and align into one clean word.      */
/* ------------------------------------------------------------------ */

export const sliceSlide: StyleFn = ({
  timeline,
  nameChars,
  roleElement,
  roleWrapper,
}) => {
  const SLICES = 5;
  const reach = window.innerWidth * 1.1;

  // Each slice is a full copy of the heading, clipped to one horizontal band.
  // Bands overlap slightly so no seam shows. The first and last bands extend
  // past the box so tall glyphs are never cut off.
  const slices = Array.from({ length: SLICES }, (_, index) => {
    const slice = roleElement.cloneNode(true) as HTMLElement;
    const top = index === 0 ? "-30%" : `${(index / SLICES) * 100 - 0.4}%`;
    const bottom =
      index === SLICES - 1
        ? "-30%"
        : `${100 - ((index + 1) / SLICES) * 100 - 0.4}%`;

    slice.setAttribute("aria-hidden", "true");
    Object.assign(slice.style, {
      position: "absolute",
      top: "0",
      left: "0",
      width: "100%",
      visibility: "visible",
      clipPath: `inset(${top} -5% ${bottom} -5%)`,
    });
    roleWrapper.appendChild(slice);
    return slice;
  });

  // The real heading waits until the slices have landed
  gsap.set(roleElement, { opacity: 0 });

  const nameAt = timeline.duration() - 0.3;
  timeline.fromTo(
    nameChars,
    { autoAlpha: 0, y: 24 },
    {
      autoAlpha: 1,
      y: 0,
      duration: 0.8,
      stagger: 0.03,
      ease: "power3.out",
    },
    nameAt,
  );

  const roleAt = nameAt + 0.2;
  timeline
    .fromTo(
      slices,
      {
        x: (index: number) => (index % 2 === 0 ? -reach : reach),
        skewX: (index: number) => (index % 2 === 0 ? 24 : -24),
        filter: "blur(10px)",
      },
      {
        x: 0,
        skewX: 0,
        filter: "blur(0px)",
        duration: 1.5,
        stagger: { each: 0.09, from: "center" },
        ease: "expo.out",
      },
      roleAt,
    )
    // Swap the slices for the real heading; they look identical
    .add(() => {
      gsap.set(roleElement, { opacity: 1 });
      slices.forEach((slice) => slice.remove());
    });
};
