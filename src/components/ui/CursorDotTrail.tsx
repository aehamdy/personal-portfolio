// "use client";

// import * as React from "react";
// import { createPortal } from "react-dom";

// export interface CursorDotTrailProps {
//   color?: string;
//   trailColor?: string;
//   invertedColor?: string;
//   size?: number;
//   hoverSize?: number;
//   /** Maximum trail width in pixels, independent of the dot size. */
//   trailThickness?: number;
//   borderWidth?: number;
//   followSpeed?: number;
//   trailDuration?: number;
//   zIndex?: number;
//   enabled?: boolean;
// }

// function resolveCssColor(value: string | undefined, fallback: string): string {
//   if (!value) return fallback;
//   const trimmed = value.trim();
//   const varMatch = trimmed.match(
//     /^var\(\s*(--[^,\s)]+)(?:\s*,\s*([^)]+))?\s*\)$/,
//   );

//   if (!varMatch || typeof document === "undefined") {
//     return trimmed;
//   }

//   const [, varName, inlineFallback] = varMatch;
//   const computed = getComputedStyle(document.documentElement)
//     .getPropertyValue(varName)
//     .trim();

//   return computed || inlineFallback?.trim() || fallback;
// }

// /**
//  * Independent implementation. Requires only React and React DOM.
//  * Mount once near your application root.
//  * Optional ancestor attributes:
//  * data-cursor="hide"   — hide the effect
//  * data-cursor="invert" — use invertedColor
//  * data-cursor="ring"   — force a hover ring
//  *
//  * @framerSupportedLayoutWidth auto
//  * @framerSupportedLayoutHeight auto
//  */
// export default function CursorFramer2({
//   color = "#fff",
//   trailColor = "var(--cursor-trail-color, var(--cursor-color, #ffffff))",
//   invertedColor = "#ff0000",
//   size = 12,
//   hoverSize = 40,
//   trailThickness = 5,
//   borderWidth = 2,
//   //   followSpeed = 0.18,
//   followSpeed = 0.15,
//   //   trailDuration = 200,
//   trailDuration = 300,
//   zIndex = 9999,
//   enabled = true,
// }: CursorDotTrailProps) {
//   const canvasRef = React.useRef<HTMLCanvasElement>(null);
//   const [mounted, setMounted] = React.useState(false);

//   React.useEffect(() => {
//     // eslint-disable-next-line react-hooks/set-state-in-effect
//     setMounted(true);
//   }, []);

//   React.useEffect(() => {
//     if (!mounted || !enabled) return;
//     const canvas = canvasRef.current;
//     const ctx = canvas?.getContext("2d");
//     if (!canvas || !ctx) return;

//     const finePointer = window.matchMedia("(any-pointer: fine)");
//     const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
//     let frame = 0;
//     let width = 0;
//     let height = 0;
//     let previous = 0;
//     let active = false;
//     let initialized = false;
//     let targetX = 0;
//     let targetY = 0;
//     let x = 0;
//     let y = 0;
//     let radius = Math.max(1, size / 2);
//     let ringMix = 0;
//     let targetElement: Element | null = null;
//     let points: { x: number; y: number; time: number }[] = [];

//     let activeDotColor = resolveCssColor(color, "#ffffff");
//     let activeTrailColor = resolveCssColor(trailColor, activeDotColor);
//     let activeInvertedColor = resolveCssColor(invertedColor, "#ff0000");

//     const syncThemeColors = () => {
//       activeDotColor = resolveCssColor(color, "#ffffff");
//       activeTrailColor = resolveCssColor(trailColor, activeDotColor);
//       activeInvertedColor = resolveCssColor(invertedColor, "#ff0000");
//     };

//     const observer = new MutationObserver(syncThemeColors);
//     observer.observe(document.documentElement, {
//       attributes: true,
//       attributeFilter: ["class", "data-theme", "style"],
//     });

//     const resize = () => {
//       width = window.innerWidth;
//       height = window.innerHeight;
//       const ratio = Math.min(window.devicePixelRatio || 1, 3);
//       canvas.width = Math.round(width * ratio);
//       canvas.height = Math.round(height * ratio);
//       ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
//       points = [];
//     };

//     const move = (event: PointerEvent) => {
//       if (event.pointerType === "touch") return;
//       active = true;
//       targetX = event.clientX;
//       targetY = event.clientY;
//       targetElement = event.target instanceof Element ? event.target : null;
//       if (!initialized) {
//         x = targetX;
//         y = targetY;
//         initialized = true;
//       }
//     };

//     const leave = () => {
//       active = false;
//       initialized = false;
//       points = [];
//     };

//     const tick = (now: number) => {
//       frame = 0;
//       ctx.clearRect(0, 0, width, height);
//       const dt = previous ? Math.min(now - previous, 64) : 1000 / 60;
//       previous = now;

//       if (active && initialized) {
//         const hidden = targetElement?.closest('[data-cursor="hide"]');
//         const inverted = targetElement?.closest('[data-cursor="invert"]');
//         const isRing = !!targetElement?.closest(
//           'a,button,[role="button"],[data-cursor="ring"]',
//         );
//         const smoothing =
//           1 -
//           Math.pow(
//             1 - Math.min(0.95, Math.max(0.01, followSpeed)),
//             dt / (1000 / 60),
//           );
//         x += (targetX - x) * smoothing;
//         y += (targetY - y) * smoothing;
//         radius += ((isRing ? hoverSize : size) / 2 - radius) * smoothing;
//         ringMix += ((isRing ? 1 : 0) - ringMix) * smoothing;

//         if (!hidden) {
//           const lifetime = Math.max(1, trailDuration);
//           points.push({ x, y, time: now });
//           points = points.filter((point) => now - point.time < lifetime);
//           if (points.length > 500) points.splice(0, points.length - 500);
//           ctx.strokeStyle = inverted ? invertedColor : color;
//           ctx.fillStyle = inverted ? invertedColor : color;
//           ctx.lineCap = "round";
//           ctx.lineJoin = "round";

//           for (let i = 1; trailThickness > 0 && i < points.length; i++) {
//             const a = points[i - 1];
//             const b = points[i];
//             const fade = Math.max(0, 1 - (now - a.time) / lifetime);
//             ctx.globalAlpha = fade * 0.65;
//             ctx.lineWidth = Math.max(0.01, trailThickness * fade);
//             ctx.beginPath();
//             ctx.moveTo(a.x, a.y);
//             ctx.lineTo(b.x, b.y);
//             ctx.stroke();
//           }

//           ctx.beginPath();
//           ctx.arc(x, y, Math.max(0.5, radius), 0, Math.PI * 2);
//           ctx.globalAlpha = 1 - ringMix;
//           ctx.fill();
//           ctx.globalAlpha = ringMix;
//           ctx.lineWidth = Math.max(0.5, borderWidth);
//           ctx.stroke();
//           ctx.globalAlpha = 1;
//         } else {
//           points = [];
//         }
//       }
//       frame = window.requestAnimationFrame(tick);
//     };

//     const sync = () => {
//       if (frame) window.cancelAnimationFrame(frame);
//       frame = 0;
//       previous = 0;
//       leave();
//       ctx.clearRect(0, 0, width, height);
//       if (finePointer.matches && !reducedMotion.matches && !document.hidden) {
//         frame = window.requestAnimationFrame(tick);
//       }
//     };

//     resize();
//     window.addEventListener("resize", resize);
//     window.addEventListener("pointermove", move, { passive: true });
//     window.addEventListener("blur", leave);
//     document.documentElement.addEventListener("pointerleave", leave);
//     document.addEventListener("visibilitychange", sync);
//     finePointer.addEventListener("change", sync);
//     reducedMotion.addEventListener("change", sync);
//     sync();

//     return () => {
//       observer.disconnect();
//       if (frame) window.cancelAnimationFrame(frame);
//       window.removeEventListener("resize", resize);
//       window.removeEventListener("pointermove", move);
//       window.removeEventListener("blur", leave);
//       document.documentElement.removeEventListener("pointerleave", leave);
//       document.removeEventListener("visibilitychange", sync);
//       finePointer.removeEventListener("change", sync);
//       reducedMotion.removeEventListener("change", sync);
//     };
//   }, [
//     mounted,
//     enabled,
//     color,
//     trailColor,
//     invertedColor,
//     size,
//     hoverSize,
//     borderWidth,
//     followSpeed,
//     trailDuration,
//     trailThickness,
//   ]);

//   if (!mounted || !enabled) return null;

//   return createPortal(
//     <canvas
//       ref={canvasRef}
//       aria-hidden="true"
//       style={{
//         position: "fixed",
//         inset: 0,
//         width: "100%",
//         height: "100%",
//         pointerEvents: "none",
//         zIndex,
//       }}
//     />,
//     document.body,
//   );
// }

"use client";

import * as React from "react";
import { createPortal } from "react-dom";

export interface CursorDotTrailProps {
  color?: string;
  trailColor?: string;
  invertedColor?: string;
  size?: number;
  hoverSize?: number;
  /** Maximum trail width in pixels, independent of the dot size. */
  trailThickness?: number;
  borderWidth?: number;
  followSpeed?: number;
  trailDuration?: number;
  zIndex?: number;
  enabled?: boolean;
}

function resolveCssColor(value: string | undefined, fallback: string): string {
  if (!value) return fallback;
  const trimmed = value.trim();
  const varMatch = trimmed.match(
    /^var\(\s*(--[^,\s)]+)(?:\s*,\s*([^)]+))?\s*\)$/,
  );

  if (!varMatch || typeof document === "undefined") {
    return trimmed;
  }

  const [, varName, inlineFallback] = varMatch;
  const computed = getComputedStyle(document.documentElement)
    .getPropertyValue(varName)
    .trim();

  return computed || inlineFallback?.trim() || fallback;
}

export default function CursorDotTrail({
  color = "var(--cursor-color, #ffffff)",
  trailColor = "var(--cursor-trail-color, var(--cursor-color, #ffffff))",
  invertedColor = "var(--cursor-inverted-color, #ff0000)",
  size = 12,
  hoverSize = 40,
  trailThickness = 6,
  borderWidth = 2,
  followSpeed = 0.15,
  trailDuration = 300,
  zIndex = 9999,
  enabled = true,
}: CursorDotTrailProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (!mounted || !enabled) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const finePointer = window.matchMedia("(any-pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let width = 0;
    let height = 0;
    let previous = 0;
    let active = false;
    let initialized = false;
    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;
    let radius = Math.max(1, size / 2);
    let ringMix = 0;
    let targetElement: Element | null = null;
    let points: { x: number; y: number; time: number }[] = [];

    let activeDotColor = resolveCssColor(color, "#ffffff");
    let activeTrailColor = resolveCssColor(trailColor, activeDotColor);
    let activeInvertedColor = resolveCssColor(invertedColor, "#ff0000");

    const syncThemeColors = () => {
      activeDotColor = resolveCssColor(color, "#ffffff");
      activeTrailColor = resolveCssColor(trailColor, activeDotColor);
      activeInvertedColor = resolveCssColor(invertedColor, "#ff0000");
    };

    const observer = new MutationObserver(syncThemeColors);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "style"],
    });

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 3);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      points = [];
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      active = true;
      targetX = event.clientX;
      targetY = event.clientY;
      targetElement = event.target instanceof Element ? event.target : null;
      if (!initialized) {
        x = targetX;
        y = targetY;
        initialized = true;
      }
    };

    const leave = () => {
      active = false;
      initialized = false;
      points = [];
    };

    const tick = (now: number) => {
      frame = 0;
      ctx.clearRect(0, 0, width, height);
      const dt = previous ? Math.min(now - previous, 64) : 1000 / 60;
      previous = now;

      if (active && initialized) {
        const hidden = targetElement?.closest('[data-cursor="hide"]');
        const inverted = targetElement?.closest('[data-cursor="invert"]');
        const isRing = !!targetElement?.closest(
          'a,button,[role="button"],[data-cursor="ring"]',
        );
        const smoothing =
          1 -
          Math.pow(
            1 - Math.min(0.95, Math.max(0.01, followSpeed)),
            dt / (1000 / 60),
          );
        x += (targetX - x) * smoothing;
        y += (targetY - y) * smoothing;
        radius += ((isRing ? hoverSize : size) / 2 - radius) * smoothing;
        ringMix += ((isRing ? 1 : 0) - ringMix) * smoothing;

        if (!hidden) {
          const lifetime = Math.max(1, trailDuration);
          points.push({ x, y, time: now });
          points = points.filter((point) => now - point.time < lifetime);
          if (points.length > 500) points.splice(0, points.length - 500);

          const currentTrailColor = inverted
            ? activeInvertedColor
            : activeTrailColor;
          const currentDotColor = inverted
            ? activeInvertedColor
            : activeDotColor;

          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.strokeStyle = currentTrailColor;

          for (let i = 1; trailThickness > 0 && i < points.length; i++) {
            const a = points[i - 1];
            const b = points[i];
            const fade = Math.max(0, 1 - (now - a.time) / lifetime);
            ctx.globalAlpha = fade * 0.65;
            ctx.lineWidth = Math.max(0.01, trailThickness * fade);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }

          ctx.strokeStyle = currentDotColor;
          ctx.fillStyle = currentDotColor;
          ctx.beginPath();
          ctx.arc(x, y, Math.max(0.5, radius), 0, Math.PI * 2);
          ctx.globalAlpha = 1 - ringMix;
          ctx.fill();
          ctx.globalAlpha = ringMix;
          ctx.lineWidth = Math.max(0.5, borderWidth);
          ctx.stroke();
          ctx.globalAlpha = 1;
        } else {
          points = [];
        }
      }
      frame = window.requestAnimationFrame(tick);
    };

    const sync = () => {
      syncThemeColors();
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
      leave();
      ctx.clearRect(0, 0, width, height);
      if (finePointer.matches && !reducedMotion.matches && !document.hidden) {
        frame = window.requestAnimationFrame(tick);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("blur", leave);
    document.documentElement.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", sync);
    finePointer.addEventListener("change", sync);
    reducedMotion.addEventListener("change", sync);
    sync();

    return () => {
      observer.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("blur", leave);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", sync);
      finePointer.removeEventListener("change", sync);
      reducedMotion.removeEventListener("change", sync);
    };
  }, [
    mounted,
    enabled,
    color,
    trailColor,
    invertedColor,
    size,
    hoverSize,
    borderWidth,
    followSpeed,
    trailDuration,
    trailThickness,
  ]);

  if (!mounted || !enabled) return null;

  return createPortal(
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex,
      }}
    />,
    document.body,
  );
}
