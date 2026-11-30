"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { PlatformIcon, platforms } from "@/components/platform-icons";
import { streamers, type Streamer } from "@/lib/streamers";

/*
 * Get discovered, as a bento: twelve whitelisted streamers around an open space in the middle,
 * the one waiting for you. When it scrolls in, the tiles fly in from outside and lock
 * together toward the centre, then your space draws itself and its icon pops in.
 *
 * Desktop: 6 × 4 grid, the centre 2 × 2 is yours. Tablets show 9 tiles, phones 8.
 */

const byId = (id: string) => streamers.find((s) => s.id === id)!;

// Grid areas, in order: a–l. The first eight show on phones, the first nine on tablets.
const TILES: { area: string; s: Streamer; photo2?: boolean }[] = [
  { area: "a", s: byId("n3on"), photo2: true },
  { area: "b", s: byId("lacy") },
  { area: "c", s: byId("kaicenat"), photo2: true },
  { area: "d", s: byId("ishowspeed") },
  { area: "e", s: byId("plaqueboymax") },
  { area: "f", s: byId("rakai"), photo2: true },
  { area: "g", s: byId("clavicular"), photo2: true },
  { area: "h", s: byId("ddg") },
  { area: "i", s: byId("cuffem") },
  { area: "j", s: byId("bendadonnn") },
  { area: "k", s: byId("stableronaldo") },
  { area: "l", s: byId("blueface") },
];

/* Where each tile flies in from (outward from the centre), per area, as a fraction of a tile. */
const FROM: Record<string, [number, number]> = {
  a: [-1, -1],
  b: [-0.4, -1.2],
  c: [0.4, -1.2],
  d: [1, -1],
  e: [-1.3, -0.3],
  f: [-0.8, 0.2],
  g: [0.8, -0.2],
  h: [1.3, 0.3],
  i: [-1, 1],
  j: [-0.3, 1.3],
  k: [0.3, 1.3],
  l: [1, 1],
};
// Order they land in: the ones nearest the centre first.
const ORDER = "fgbcjkeahdil";

function Tile({ s, area, photo2 }: { s: Streamer; area: string; photo2?: boolean }) {
  const [fx, fy] = FROM[area];
  return (
    <li
      data-area={area}
      className="bento-tile relative overflow-hidden rounded-[14px] bg-midnight"
      style={
        {
          gridArea: area,
          "--fx": fx,
          "--fy": fy,
          "--k": ORDER.indexOf(area),
        } as React.CSSProperties
      }
    >
      <Image
        src={photo2 && s.photo2 ? s.photo2 : s.photo}
        alt=""
        fill
        sizes="(min-width: 1024px) 400px, 50vw"
        className="bento-photo object-cover"
      />
      {/* The gradient from the top, under the name and platform */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[55%] bg-[linear-gradient(180deg,rgb(1_8_43/0.78),rgb(1_8_43/0.35)_45%,transparent)]"
      />
      <p className="absolute top-3 left-3.5 flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em] text-white sm:text-[17px]">
        {s.name}
        {s.platform && (
          <span
            className="flex size-[18px] items-center justify-center rounded-[5px]"
            style={{ backgroundColor: platforms[s.platform].color }}
          >
            <PlatformIcon
              platform={s.platform}
              className={`size-3 ${s.platform === "kick" ? "text-black" : "text-white"}`}
            />
          </span>
        )}
      </p>
    </li>
  );
}

export function DiscoverBento() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.dataset.in = "true";
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.dataset.in = "true";
        io.disconnect();
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="bento mx-auto max-w-[1200px] px-3 sm:px-6">
      <p className="sr-only">
        Whitelisted streamers include {TILES.map((t) => t.s.name).join(", ")}, and a spot for you.
      </p>
      <ul aria-hidden="true" className="bento-grid grid gap-2 sm:gap-3">
        {TILES.map((t) => (
          <Tile key={t.area} {...t} />
        ))}
        {/* Your spot: the open space in the middle */}
        <li className="bento-you relative flex flex-col items-center justify-center rounded-[14px] text-center [grid-area:y]">
          <span aria-hidden="true" className="bento-you-edge absolute inset-0 rounded-[14px]" />
          <span className="bento-you-icon flex size-14 items-center justify-center rounded-full bg-royal text-white shadow-[0_12px_30px_-10px_rgb(32_79_206/0.9)] sm:size-16">
            <svg viewBox="0 0 24 24" className="size-7" fill="none" aria-hidden="true">
              <circle cx="12" cy="8.5" r="3.8" stroke="currentColor" strokeWidth="1.8" />
              <path
                d="M4.8 19.5c1.3-3.3 4-5 7.2-5s5.9 1.7 7.2 5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <p className="bento-you-text mt-4 text-[clamp(1.6rem,3vw,2.4rem)] leading-none font-semibold tracking-[-0.04em] text-fg">
            You
          </p>
          <p className="bento-you-text mt-2 max-w-[18ch] text-[14px] text-fg-muted sm:text-[15px]">
            Your spot, next to the biggest names.
          </p>
        </li>
      </ul>
    </div>
  );
}
