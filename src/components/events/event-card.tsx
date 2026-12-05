"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";

export type EventItem = {
  id: string;
  name: string;
  image: string;
  /** Optional clip of the moment itself (path without extension: .av1.mp4 / .h264.mp4). */
  video?: string;
  /** Where the clip starts, so the poster\'s logo above it stays visible. */
  videoTop?: string;
};

/**
 * An event poster. Hover it and the whole card turns into the moment itself: the clip fades in
 * over the poster, masked so the poster's own title (top) and bottom art stay where they are.
 * On mouse devices the clip starts loading as the section nears the screen, so the hover
 * plays at once; touch devices never load it.
 */
export function EventCard({ e }: { e: EventItem }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const io = new IntersectionObserver(
      ([en]) => {
        if (!en.isIntersecting) return;
        v.preload = "auto";
        v.load();
        io.disconnect();
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const onEnter = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.preload === "none") v.preload = "auto";
    v.play().catch(() => {});
  };
  const onLeave = () => videoRef.current?.pause();

  return (
    <li
      className="poster event-poster group relative aspect-[1558/2481]"
      onPointerEnter={e.video ? onEnter : undefined}
      onPointerLeave={e.video ? onLeave : undefined}
    >
      <div className="edge absolute inset-0 overflow-hidden rounded-[var(--radius-card)] bg-midnight shadow-[0_24px_48px_-30px_rgb(1_8_43/0.65)]">
        <Image
          src={e.image}
          alt={`${e.name} poster`}
          fill
          sizes="370px"
          quality={90}
          className="object-cover"
        />
        {e.video && (
          <video
            ref={videoRef}
            aria-hidden="true"
            muted
            loop
            playsInline
            preload="none"
            className="event-video absolute inset-0 size-full object-cover"
            style={
              (e.videoTop
                ? {
                    top: e.videoTop,
                    bottom: "15%",
                    height: "auto",
                    maskImage:
                      "linear-gradient(to bottom, transparent, black 6%, black 94%, transparent)",
                  }
                : {}) as CSSProperties
            }
          >
            <source src={`${e.video}.av1.mp4`} type='video/mp4; codecs="av01.0.05M.10"' />
            <source src={`${e.video}.h264.mp4`} type="video/mp4" />
          </video>
        )}
      </div>
    </li>
  );
}
