"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

export type EventItem = {
  id: string;
  name: string;
  image: string;
  /** Optional clip of the moment itself (path without extension: .av1.mp4 / .h264.mp4). */
  video?: string;
};

/**
 * An event poster. Hover it and the poster dims while a small player (300px) opens over it,
 * playing the moment; the player follows the pointer (smoothly, its centre kept on the
 * poster) and glides back to the middle as it closes. Nothing loads until the first hover.
 */
export function EventCard({ e }: { e: EventItem }) {
  const rootRef = useRef<HTMLLIElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const s = useRef({ x: 0, y: 0, tx: 0, ty: 0, raf: 0 });

  useEffect(() => {
    const st = s.current;
    return () => cancelAnimationFrame(st.raf);
  }, []);

  // Eases the player toward the pointer each frame, so it trails it softly.
  const follow = () => {
    const st = s.current;
    st.x += (st.tx - st.x) * 0.16;
    st.y += (st.ty - st.y) * 0.16;
    playerRef.current?.style.setProperty("--mx", `${st.x.toFixed(1)}px`);
    playerRef.current?.style.setProperty("--my", `${st.y.toFixed(1)}px`);
    st.raf =
      Math.abs(st.tx - st.x) > 0.3 || Math.abs(st.ty - st.y) > 0.3
        ? requestAnimationFrame(follow)
        : 0;
  };
  const aim = (x: number, y: number) => {
    const st = s.current;
    st.tx = x;
    st.ty = y;
    if (!st.raf) st.raf = requestAnimationFrame(follow);
  };

  const onMove = (ev: React.PointerEvent) => {
    const r = rootRef.current!.getBoundingClientRect();
    // Offset from the poster's centre, the player's centre kept inside the poster.
    const x = Math.max(-r.width / 2, Math.min(r.width / 2, ev.clientX - r.left - r.width / 2));
    const y = Math.max(-r.height / 2, Math.min(r.height / 2, ev.clientY - r.top - r.height / 2));
    aim(x, y);
  };
  const onEnter = (ev: React.PointerEvent) => {
    const v = videoRef.current;
    if (v) {
      if (v.preload === "none") v.preload = "auto";
      v.play().catch(() => {});
    }
    onMove(ev);
  };
  const onLeave = () => {
    videoRef.current?.pause();
    aim(0, 0);
  };

  return (
    <li
      ref={rootRef}
      className="poster group relative aspect-[1558/2481]"
      onPointerEnter={e.video ? onEnter : undefined}
      onPointerMove={e.video ? onMove : undefined}
      onPointerLeave={e.video ? onLeave : undefined}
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
        {/* Dims on hover, so the player stands out */}
        {e.video && <div aria-hidden="true" className="event-dim absolute inset-0" />}
      </div>
      {e.video && (
        <div
          ref={playerRef}
          aria-hidden="true"
          className="event-player pointer-events-none absolute top-1/2 left-1/2 z-10 w-[300px] overflow-hidden rounded-[12px] bg-midnight ring-1 ring-white/15"
        >
          <div className="relative aspect-video">
            <video
              ref={videoRef}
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
