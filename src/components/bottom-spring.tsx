"use client";

import { useEffect } from "react";

/*
 * Elastic end of page, kept deliberately light.
 *
 * - Only the footer moves (a small layer with no video). It slides up over the white padding
 *   under the last banner, revealing a little more of the logo behind it.
 * - While you pull (wheel, trackpad or finger), it follows the input 1:1 through a rubber-band
 *   curve, capped at MAX. When the input stops, a critically damped spring returns it: quick,
 *   smooth, no overshoot.
 * - Trackpad momentum after the fingers lift is ignored, so it can't re-grab the footer.
 * - One rAF loop runs only while the footer is out of place; nothing runs at rest.
 */
const MAX = 150; // the most the footer lifts, in px
const RUBBER = 0.85; // higher = follows the fingers more directly
const K = 260; // spring stiffness
const RELEASE_MS = 90; // no input for this long = the gesture has ended

const rubber = (x: number) => (1 - 1 / ((x * RUBBER) / MAX + 1)) * MAX;
const unrubber = (y: number) => (MAX / RUBBER) * (1 / (1 - Math.min(y, MAX - 0.01) / MAX) - 1);

export function BottomSpring() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const footer = document.querySelector<HTMLElement>(".page-lift");
    if (!footer) return;
    const html = document.documentElement;
    html.style.overscrollBehaviorY = "none"; // one rubber band only (no native bounce on top)

    const lenis = () =>
      (window as unknown as { __lenis?: { scroll: number; limit: number } }).__lenis;
    const atBottom = () => {
      const l = lenis();
      return l
        ? l.scroll >= l.limit - 2
        : window.scrollY >= html.scrollHeight - window.innerHeight - 2;
    };

    let raw = 0; // accumulated pull input, px
    let pull = 0; // on screen, px
    let vel = 0;
    let pulling = false;
    let lastInput = 0;
    let quietUntil = 0; // momentum lockout after a release
    let raf = 0;
    let last = 0;

    const paint = () => {
      footer.style.transform = pull > 0.1 ? `translate3d(0, ${(-pull).toFixed(2)}px, 0)` : "";
      footer.style.willChange = pull > 0.1 ? "transform" : "";
    };
    const frame = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      if (pulling && now - lastInput > RELEASE_MS) {
        pulling = false;
        raw = 0;
        quietUntil = now + 160;
      }
      if (pulling) {
        pull = rubber(raw);
        vel = 0;
      } else {
        // Critically damped: returns as fast as possible without overshooting.
        vel += (-K * pull - 2 * Math.sqrt(K) * vel) * dt;
        pull = Math.max(0, pull + vel * dt);
      }
      paint();
      if (!pulling && pull < 0.1) {
        pull = vel = 0;
        paint();
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const input = (d: number) => {
      const now = performance.now();
      if (!pulling) {
        // Momentum still flowing after a release: keep ignoring it until it pauses.
        if (now < quietUntil) {
          quietUntil = now + 160;
          return;
        }
        if (d <= 0 || !atBottom()) return;
        pulling = true;
        raw = unrubber(pull); // grab it where it is, even mid-return
      }
      raw = Math.max(0, raw + d);
      lastInput = now;
      start();
    };

    const onWheel = (e: WheelEvent) => input(e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY);
    let touchY: number | null = null;
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0].clientY;
      quietUntil = 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (touchY === null) return;
      const y = e.touches[0].clientY;
      input(touchY - y);
      touchY = y;
      lastInput = performance.now() + 1e6; // a finger on the glass never times out
    };
    const onTouchEnd = () => {
      touchY = null;
      lastInput = 0; // released on the next frame
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      cancelAnimationFrame(raf);
      footer.style.transform = "";
      footer.style.willChange = "";
      html.style.overscrollBehaviorY = "";
    };
  }, []);
  return null;
}
