"use client";

import { useEffect, useRef, useState } from "react";

/** The clips the final banner cycles through, in this order. Add a line to add a clip. */
const REEL: { base: string; poster?: string }[] = [
  { base: "/media/signup/lacy", poster: "/media/signup/lacy.webp" },
  // Cropped above its burned-in captions, so the banner stays clean (client).
  { base: "/media/signup/pbm-clean", poster: "/media/signup/pbm-clean.webp" },
  { base: "/media/hero-n3on3.m", poster: "/media/hero-n3on3-poster.webp" },
  { base: "/media/events/clip-gta6", poster: "/media/events/clip-gta6-poster.webp" },
  {
    base: "/media/events/clip-streamer-university",
    poster: "/media/events/clip-streamer-university-poster.webp",
  },
  { base: "/media/events/clip-brandrisk", poster: "/media/events/clip-brandrisk-poster.webp" },
];
const SHOW_MS = 2600; // each clip stays this long, then the next fades in

/**
 * Background videos for the final banner: a quick reel, one clip after another in REEL's order,
 * with a short crossfade. Only the playing clip and the next two load, and only once the
 * banner is near the screen; everything pauses off screen.
 */
export function CtaReel({ className = "" }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const vids = useRef<(HTMLVideoElement | null)[]>([]);
  const [on, setOn] = useState(false); // near the screen
  const [cur, setCur] = useState(0);
  // Clips with sources attached: the current one, the next two, and the one fading out.
  const near = (k: number) => {
    const d = (k - cur + REEL.length) % REEL.length;
    return d <= 2 || d === REEL.length - 1;
  };

  // Start (and pause) with visibility.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), {
      rootMargin: "150% 0px",
    });
    io.observe(rootRef.current!);
    return () => io.disconnect();
  }, []);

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
    const t = window.setTimeout(() => setCur((cur + 1) % REEL.length), SHOW_MS);
    return () => window.clearTimeout(t);
  }, [cur, on]);

  // Pause the clip that just faded out (after the fade).
  useEffect(() => {
    const t = window.setTimeout(() => {
      vids.current.forEach((x, k) => {
        if (k !== cur) x?.pause();
      });
    }, 600);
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
          preload={near(k) && on ? "auto" : "none"}
          poster={c.poster}
          className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ease-in-out ${
            k === cur ? "opacity-100" : "opacity-0"
          }`}
        >
          {near(k) && (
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
