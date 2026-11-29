"use client";

import { useEffect } from "react";

/*
 * Stretchy end of page (ported from the client's stretchy-footer prototype).
 *
 * Physics, as in the prototype:
 * - Pushing past the bottom gets heavier near the max; pulling back up is 1:1, never glued.
 * - While held, a stiff critically damped spring tracks the pull; on release the target drops
 *   to 0 and a softer, under-damped spring brings it back with one small bounce.
 * - Trackpad momentum is told apart from a real swipe (fast events that stop growing and fall
 *   well below the swipe's peak) and swallowed, so the fingers lifting never re-grab it.
 * - A slow leak while "held" by wheel input means it can never get stuck.
 *
 * Rendering, for this page: the whole page (content and footer) lifts together by the stretch,
 * in whole pixels so no seam can open between them, and the logo mark behind stretches up
 * from the bottom to fill the gap. Transforms only, composited.
 */
const MAX = 280; // px
const RESIST = 0.9;
const RELEASE_K = 220; // spring stiffness after release
const RELEASE_C = 18; // damping after release (under-damped: one soft bounce)

export function BottomSpring() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lifts = Array.from(document.querySelectorAll<HTMLElement>(".page-lift"));
    const mark = document.querySelector<HTMLElement>(".footer-mark");
    if (!lifts.length) return;
    const root = document.documentElement;
    root.style.overscrollBehaviorY = "none";
    document.body.style.overscrollBehaviorY = "none";
    if (mark) mark.style.transformOrigin = "50% 100%";

    let pull = 0; // target, from input
    let s = 0; // on screen
    let v = 0;
    let running = false;
    let prev = 0;
    let lastIn = -1e9;
    let lastT = 0;
    let lastAbs = 0;
    let falling = 0;
    let peak = 0;
    let tail = false;
    let touchY: number | null = null;
    let markH = mark?.offsetHeight || 1;
    const ro = new ResizeObserver(() => (markH = mark?.offsetHeight || 1));
    if (mark) ro.observe(mark);

    const lenis = () =>
      (window as unknown as { __lenis?: { scroll: number; limit: number } }).__lenis;
    const atBottom = () => {
      const l = lenis();
      return l
        ? l.scroll >= l.limit - 2
        : Math.ceil(window.scrollY + window.innerHeight) >= root.scrollHeight - 2;
    };

    const add = (d: number) => {
      if (d > 0) {
        const room = 1 - pull / MAX;
        pull += d * RESIST * room * room;
      } else pull += d;
      pull = Math.min(MAX, Math.max(0, pull));
      lastIn = performance.now();
      wake();
    };
    // Input we use is kept from the smooth-scroll too (capture phase, registered first).
    const consume = (e: Event) => {
      if (e.cancelable) e.preventDefault();
      e.stopImmediatePropagation();
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return; // pinch-zoom
      const d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
      const now = performance.now();
      const gap = now - lastT;
      const a = Math.abs(d);
      lastT = now;
      // A gap or a jump in size = a new swipe.
      if (gap > 120 || a > lastAbs * 1.4 + 2) {
        tail = false;
        peak = 0;
        falling = 0;
      }
      peak = Math.max(peak, a);
      falling = gap < 50 && a <= lastAbs ? falling + 1 : 0; // trackpads repeat values
      lastAbs = a;

      if (d < 0) {
        tail = false;
        if (pull > 0.5 || s > 0.5) {
          consume(e);
          add(d);
        }
        return;
      }
      if (pull <= 0.5 && !atBottom()) return; // normal page scroll
      consume(e);
      if (tail || (falling >= 3 && a < peak * 0.8)) {
        tail = true; // momentum after the fingers lifted: swallow it
        return;
      }
      add(d);
    };
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (touchY == null) return;
      const y = e.touches[0].clientY;
      const d = touchY - y;
      touchY = y;
      if (pull > 0.5 || (d > 0 && atBottom())) {
        consume(e);
        add(d);
      }
    };
    const onTouchEnd = () => {
      touchY = null;
      lastIn = -1e9;
      wake();
    };
    const reset = () => {
      touchY = null;
      tail = false;
      lastIn = -1e9;
      wake();
    };

    const render = () => {
      const lift = Math.max(0, s);
      const y = Math.round(s);
      const t = y !== 0 ? `translate3d(0, ${-y}px, 0)` : "";
      for (const el of lifts) el.style.transform = t;
      if (mark)
        mark.style.transform = lift > 0.05 ? `scaleY(${(1 + lift / markH).toFixed(4)})` : "";
    };
    const frame = (t: number) => {
      const dt = Math.min(0.032, (t - prev) / 1000 || 0.016);
      prev = t;
      const holding = touchY != null || t - lastIn < 90;
      if (!holding)
        pull = 0; // let go: spring back with a bounce
      else if (touchY == null) pull *= Math.exp(-dt * 2.5); // safety net, can't get stuck
      const k = holding ? 900 : RELEASE_K;
      const c = holding ? 2 * Math.sqrt(k) : RELEASE_C;
      for (let i = 0; i < 4; i++) {
        const st = dt / 4;
        v += (-k * (s - pull) - c * v) * st;
        s += v * st;
      }
      if (!holding && Math.abs(s) < 0.05 && Math.abs(v) < 0.05) {
        s = v = 0;
        running = false;
        render();
        for (const el of lifts) el.style.willChange = "";
        return;
      }
      render();
      requestAnimationFrame(frame);
    };
    const wake = () => {
      if (running) return;
      running = true;
      for (const el of lifts) el.style.willChange = "transform";
      prev = performance.now();
      requestAnimationFrame(frame);
    };

    const opts = { passive: false, capture: true } as const;
    window.addEventListener("wheel", onWheel, opts);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, opts);
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("touchcancel", onTouchEnd);
    window.addEventListener("blur", reset);
    document.addEventListener("visibilitychange", reset);
    return () => {
      window.removeEventListener("wheel", onWheel, opts);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove, opts);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("blur", reset);
      document.removeEventListener("visibilitychange", reset);
      ro.disconnect();
      for (const el of lifts) el.style.transform = el.style.willChange = "";
      if (mark) mark.style.transform = "";
      root.style.overscrollBehaviorY = document.body.style.overscrollBehaviorY = "";
    };
  }, []);
  return null;
}
