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
 * An event poster that, on hover, plays the moment itself: the poster fades into the clip
 * and back out when the pointer leaves. Nothing loads until the first hover.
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
      className="poster group relative aspect-[1558/2481] overflow-hidden rounded-[var(--radius-card)] bg-midnight shadow-[0_24px_48px_-30px_rgb(1_8_43/0.65)]"
      onPointerEnter={e.video ? play : undefined}
      onPointerLeave={e.video ? stop : undefined}
    >
      <Image
        src={e.image}
        alt={`${e.name} poster`}
        fill
        sizes="370px"
        quality={90}
        className="object-cover"
      />
      {e.video && (
        <>
          <video
            ref={ref}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
            className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          >
            <source src={`${e.video}.av1.mp4`} type='video/mp4; codecs="av01.0.05M.10"' />
            <source src={`${e.video}.h264.mp4`} type="video/mp4" />
          </video>
          <span className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[12px] font-medium text-white backdrop-blur transition-opacity duration-300 group-hover:opacity-0">
            <svg viewBox="0 0 12 12" className="size-2.5" fill="currentColor" aria-hidden="true">
              <path d="M3 1.8v8.4L10 6z" />
            </svg>
            Hover to watch
          </span>
        </>
      )}
    </li>
  );
}
