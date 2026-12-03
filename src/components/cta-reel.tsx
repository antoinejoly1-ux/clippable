"use client";

import { useEffect, useRef, useState } from "react";

/** The clips the final banner cycles through. Add a clip here to put it in the rotation. */
const REEL = [
  { base: "/media/cta-kai", poster: "/media/cta-kai-poster.webp" },
  { base: "/media/signup/lacy", poster: "/media/signup/lacy.webp" },
  { base: "/media/signup/pbm", poster: "/media/signup/pbm.webp" },
];
const SHOW_MS = 7000; // each clip stays this long, then the next fades in

/**
 * Background videos for the final banner: they switch between each other on their own, in a
 * random order, with a crossfade. Only the playing clip and the next one load, and only once
 * the banner is near the screen; everything pauses off screen.
 */
export function CtaReel({ className = "" }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const vids = useRef<(HTMLVideoElement | null)[]>([]);
  const [on, setOn] = useState(false); // near the screen
  const [cur, setCur] = useState(0);
  const [loaded, setLoaded] = useState<Set<number>>(() => new Set([0]));

  // Start (and pause) with visibility.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), {
      rootMargin: "50% 0px",
    });
    io.observe(rootRef.current!);
    return () => io.disconnect();
  }, []);

  // Pick a random next clip (never the same one twice in a row) and preload it.
  const nextOf = (i: number) => {
    const others = REEL.map((_, k) => k).filter((k) => k !== i);
    return others[Math.floor(Math.random() * others.length)];
  };
  const next = useRef(1);

  useEffect(() => {
    const v = vids.current[cur];
    if (!on) {
      vids.current.forEach((x) => x?.pause());
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    if (v) {
      v.currentTime = 0;
      v.play().catch(() => {});
    }
    next.current = nextOf(cur);
    setLoaded((s) => (s.has(next.current) ? s : new Set(s).add(next.current)));
    const t = window.setTimeout(() => setCur(next.current), SHOW_MS);
    return () => window.clearTimeout(t);
  }, [cur, on]);

  // Pause the clip that just faded out (after the fade).
  useEffect(() => {
    const t = window.setTimeout(() => {
      vids.current.forEach((x, k) => {
        if (k !== cur) x?.pause();
      });
    }, 1200);
    return () => window.clearTimeout(t);
  }, [cur]);

  return (
    <div ref={rootRef} aria-hidden="true" className={className}>
      {REEL.map((c, k) => (
        <video
          key={c.base}
          ref={(el) => {
            vids.current[k] = el;
          }}
          muted
          loop
          playsInline
          preload={loaded.has(k) && on ? "auto" : "none"}
          poster={k === 0 || loaded.has(k) ? c.poster : undefined}
          className={`absolute inset-0 size-full object-cover transition-opacity duration-1000 ease-in-out ${
            k === cur ? "opacity-100" : "opacity-0"
          }`}
        >
          {loaded.has(k) && (
            <>
              <source src={`${c.base}.av1.mp4`} type='video/mp4; codecs="av01.0.05M.10"' />
              <source src={`${c.base}.h264.mp4`} type="video/mp4" />
            </>
          )}
        </video>
      ))}
    </div>
  );
}
