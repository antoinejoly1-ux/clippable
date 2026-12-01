"use client";

import Image from "next/image";
import { useRef } from "react";

export type EventItem = {
  id: string;
  name: string;
  image: string;
  /** Optional clip of the moment itself (path without extension: .av1.mp4 / .h264.mp4). */
  video?: string;
};

/**
 * An event poster. The poster never changes; hovering it opens a small player (300px wide)
 * over it, playing the moment itself, and it closes again when the pointer leaves. Nothing
 * loads until the first hover.
 */
export function EventCard({ e }: { e: EventItem }) {
  const ref = useRef<HTMLVideoElement>(null);
  const play = () => {
    const v = ref.current;
    if (!v) return;
    if (v.preload === "none") v.preload = "auto";
    v.play().catch(() => {});
  };
  const stop = () => ref.current?.pause();
  return (
    <li
      className="poster group relative aspect-[1558/2481]"
      onPointerEnter={e.video ? play : undefined}
      onPointerLeave={e.video ? stop : undefined}
    >
      <div className="absolute inset-0 overflow-hidden rounded-[var(--radius-card)] bg-midnight shadow-[0_24px_48px_-30px_rgb(1_8_43/0.65)]">
        <Image
          src={e.image}
          alt={`${e.name} poster`}
          fill
          sizes="370px"
          quality={90}
          className="object-cover"
        />
      </div>
      {e.video && (
        <div
          aria-hidden="true"
          className="event-player pointer-events-none absolute top-1/2 left-1/2 z-10 w-[300px] max-w-[92%] overflow-hidden rounded-[12px] bg-midnight ring-1 ring-white/15"
        >
          <div className="relative aspect-video">
            <video
              ref={ref}
              muted
              loop
              playsInline
              preload="none"
              className="absolute inset-0 size-full object-cover"
            >
              <source src={`${e.video}.av1.mp4`} type='video/mp4; codecs="av01.0.05M.10"' />
              <source src={`${e.video}.h264.mp4`} type="video/mp4" />
            </video>
          </div>
          <p className="flex items-center gap-2 px-3 py-2 text-[12px] font-medium text-white">
            <span className="flex size-4 items-center justify-center rounded-full bg-white text-midnight">
              <svg viewBox="0 0 12 12" className="size-2" fill="currentColor">
                <path d="M3.5 2v8l6-4z" />
              </svg>
            </span>
            {e.name}
          </p>
        </div>
      )}
    </li>
  );
}
