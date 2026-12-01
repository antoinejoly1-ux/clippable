"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/*
 * The event posters as a little pyramid: one in front, two tilted behind (12°). Tap a poster
 * behind to bring it forward, tap the front one to move on, or swipe left / right. Arrow keys
 * work too. Each move is a spring, so the stack turns rather than jumps.
 */
export type EventPoster = { id: string; name: string; image: string; video?: string };

/** The front poster plays its moment (if it has a clip); the others hold still. */
function FanVideo({ base, active }: { base: string; active: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (active) {
      v.preload = "auto";
      v.play().catch(() => {});
    } else v.pause();
  }, [active]);
  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 size-full object-cover transition-opacity duration-500 ${active ? "opacity-100" : "opacity-0"}`}
    >
      <source src={`${base}.av1.mp4`} type='video/mp4; codecs="av01.0.05M.10"' />
      <source src={`${base}.h264.mp4`} type="video/mp4" />
    </video>
  );
}

// Where each poster sits, by its place relative to the front one (0 front, 1 right, 2 left).
const SLOTS = [
  { x: "0%", r: "0deg", s: 1, z: 3, o: 1 },
  { x: "44%", r: "12deg", s: 0.84, z: 1, o: 0.92 },
  { x: "-44%", r: "-12deg", s: 0.84, z: 2, o: 0.92 },
];

export function EventsFan({ events }: { events: EventPoster[] }) {
  const n = events.length;
  const [front, setFront] = useState(Math.floor(n / 2));
  const start = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  const turn = (by: number) => setFront((f) => (f + by + n) % n);

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label="Big events"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") turn(1);
        else if (e.key === "ArrowLeft") turn(-1);
      }}
      onPointerDown={(e) => {
        start.current = { x: e.clientX, y: e.clientY };
        swiped.current = false;
      }}
      onPointerMove={(e) => {
        const s = start.current;
        if (!s || swiped.current) return;
        const dx = e.clientX - s.x;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - s.y)) {
          swiped.current = true;
          turn(dx < 0 ? 1 : -1);
        }
      }}
      onPointerUp={() => (start.current = null)}
      onPointerCancel={() => (start.current = null)}
      className="events-fan relative mx-auto aspect-[1.25] w-full max-w-[56rem] touch-pan-y outline-none select-none focus-visible:ring-2 focus-visible:ring-link focus-visible:ring-offset-4 sm:aspect-[1.45]"
    >
      {events.map((e, i) => {
        const rel = (i - front + n) % n;
        const slot = SLOTS[rel] ?? SLOTS[0];
        return (
          <button
            key={e.id}
            type="button"
            aria-label={rel === 0 ? `${e.name} (showing). Next event` : `Show ${e.name}`}
            aria-current={rel === 0 ? "true" : undefined}
            onClick={() => {
              if (swiped.current) return;
              if (rel === 0) turn(1);
              else setFront(i);
            }}
            className="events-card absolute top-[4%] left-1/2 aspect-[1558/2481] w-[min(56%,22rem)] overflow-hidden rounded-[12px] bg-midnight sm:rounded-[var(--radius-card)]"
            style={
              {
                "--x": slot.x,
                "--r": slot.r,
                "--s": slot.s,
                zIndex: slot.z,
                opacity: slot.o,
              } as React.CSSProperties
            }
          >
            <Image
              src={e.image}
              alt={`${e.name} poster`}
              fill
              draggable={false}
              sizes="(min-width: 768px) 352px, 56vw"
              quality={90}
              className="pointer-events-none object-cover"
            />
            {e.video && <FanVideo base={e.video} active={rel === 0} />}
          </button>
        );
      })}
    </div>
  );
}
