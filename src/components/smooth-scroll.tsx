"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";

/**
 * Inertial smooth scrolling (Lenis). Native scroll is kept, so sticky and scroll listeners still work.
 * Its rAF loop only runs while Lenis is scrolling, so an idle page doesn't keep the main thread awake.
 * Also pauses infinite CSS animations inside `[data-pause-offscreen]` sections while they're off screen.
 */
export function SmoothScroll() {
  useEffect(() => {
    // The header is clear over the hero's sky and frosts once the page moves.
    const root = document.documentElement;
    const header = document.querySelector<HTMLElement>(".site-header");
    // The header blends in with the scroll instead of switching:
    // --hdr (frost) eases 0 → 1 over the first 30% of a screen; --hdr-ink (type colour)
    // crosses over in the middle of that, once the frost is light enough to read ink on.
    const ease = (t: number) => t * t * (3 - 2 * t);
    let vh = window.innerHeight;
    const onResize = () => (vh = window.innerHeight);
    window.addEventListener("resize", onResize, { passive: true });
    let last = "";
    let lastY = -1;
    // Takes the scroll position as a value (from Lenis), so it never reads window.scrollY,
    // which can force a synchronous layout mid-frame.
    const update = (y: number) => {
      if (y === lastY) return;
      lastY = y;
      if (y > vh * 0.35 && last === "1.00|1.00" && root.dataset.scrolled === "true") return;
      const t = y / (vh * 0.3);
      const frost = ease(Math.min(1, Math.max(0, t)));
      const ink = ease(Math.min(1, Math.max(0, (t - 0.42) / 0.2)));
      const key = `${frost.toFixed(2)}|${ink.toFixed(2)}`;
      if (key !== last) {
        last = key;
        // Scoped to the header, so only it restyles (a :root variable restyles the page).
        header?.style.setProperty("--hdr", frost.toFixed(3));
        header?.style.setProperty("--hdr-ink", ink.toFixed(3));
      }
      const on = y > 8 ? "true" : "false";
      if (root.dataset.scrolled !== on) root.dataset.scrolled = on;
    };
    // Without Lenis (reduced motion), read once per frame.
    let pending = 0;
    const onScroll = () => {
      if (!pending)
        pending = requestAnimationFrame(() => {
          pending = 0;
          update(window.scrollY);
        });
    };
    update(window.scrollY);

    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        (e.target as HTMLElement).dataset.running = e.isIntersecting ? "true" : "false";
      }
    });
    document.querySelectorAll("[data-pause-offscreen]").forEach((el) => io.observe(el));

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => {
        io.disconnect();
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onResize);
      };
    }

    const lenis = new Lenis({ autoRaf: false, lerp: 0.1, anchors: true });
    let id = 0;
    const loop = (t: number) => {
      lenis.raf(t);
      id = lenis.isScrolling ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => {
      // A loop that wakes from idle starts its clock fresh; otherwise Lenis measures the whole
      // idle gap as one frame and a programmatic glide finishes instantly.
      if (!id)
        id = requestAnimationFrame((t) => {
          (lenis as unknown as { time: number }).time = t;
          loop(t);
        });
    };
    const events = ["wheel", "touchstart", "keydown", "click", "pointerdown"] as const;
    for (const ev of events) window.addEventListener(ev, kick, { passive: true });
    lenis.on("scroll", (l: Lenis) => {
      kick();
      update(l.scroll);
    });
    // Shared so the clip story can glide onto its key frames. Starting a glide also wakes
    // the rAF loop, which otherwise only runs while the user is scrolling.
    (window as unknown as { __lenis?: object }).__lenis = {
      scrollTo: (y: number, o: object) => {
        lenis.scrollTo(y, o);
        kick();
      },
      get isScrolling() {
        return lenis.isScrolling;
      },
      get direction() {
        return lenis.direction;
      },
      get scroll() {
        return lenis.scroll;
      },
      get limit() {
        return lenis.limit;
      },
    };
    kick();
    return () => {
      io.disconnect();
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(id);
      for (const ev of events) window.removeEventListener(ev, kick);
      lenis.destroy();
      delete (window as unknown as { __lenis?: object }).__lenis;
    };
  }, []);
  return null;
}
