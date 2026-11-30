"use client";

import { useRef, useState } from "react";
import { LazyVideo } from "@/components/lazy-video";
import { PlatformIcon, platforms } from "@/components/platform-icons";
import { SOCIAL_ICONS } from "@/components/social-links";
import { makeTimeline, reducedMotion, useWhileVisible } from "@/components/steps/step-visuals";

/* ─────────────────────────────────────────────────────────────────── */
/* 01 · Go live: your stream, chat flying, viewers climbing             */
/* ─────────────────────────────────────────────────────────────────── */

const CHAT = [
  ["kingzz", "NO WAY 😭"],
  ["mira_x", "CLIP THAT"],
  ["dvn", "bro is cooking 🔥"],
  ["lilt", "W stream"],
  ["ace", "clip it clip it"],
  ["noor", "LMAOOO"],
];

export function GoLiveVisual() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(3);
  const [viewers, setViewers] = useState(12480);

  useWhileVisible(rootRef, () => {
    if (reducedMotion()) return () => {};
    const id = window.setInterval(() => {
      setN((v) => v + 1);
      setViewers((v) => v + 37 + Math.floor(Math.random() * 90));
    }, 900);
    return () => window.clearInterval(id);
  });

  const shown = Array.from({ length: 3 }, (_, i) => n - 3 + i);
  return (
    <div ref={rootRef} aria-hidden="true" className="w-[min(18.5rem,100%)]">
      <div className="ui-window overflow-hidden rounded-[12px] border border-border bg-bg shadow-[0_24px_48px_-28px_rgb(1_8_43/0.45)]">
        <div className="relative aspect-video bg-midnight">
          <LazyVideo
            poster="/media/signup/pbm.webp"
            sources={[
              { src: "/media/signup/pbm.av1.mp4", type: 'video/mp4; codecs="av01.0.05M.10"' },
              { src: "/media/signup/pbm.h264.mp4", type: "video/mp4" },
            ]}
            className="absolute inset-0 size-full object-cover"
          />
          <span className="absolute top-2 left-2 flex items-center gap-1 rounded-[4px] bg-live px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-[0.08em] text-white uppercase">
            <span className="size-1 animate-live rounded-full bg-white" />
            Live
          </span>
          <span className="absolute top-2 right-2 rounded-[4px] bg-midnight/70 px-1.5 py-0.5 font-mono text-[9px] text-white tabular-nums backdrop-blur">
            👁 {viewers.toLocaleString("en-US")}
          </span>
        </div>
        <ul className="flex h-[4.6rem] flex-col justify-end gap-1 overflow-hidden px-2.5 py-2">
          {shown.map((i) => {
            const [u, m] = CHAT[((i % CHAT.length) + CHAT.length) % CHAT.length];
            return (
              <li
                key={i}
                className="animate-[signup-rise_400ms_var(--ease-out-expo)_both] truncate text-[11px] text-fg-muted"
              >
                <span className="font-semibold text-electric">{u}</span> {m}
              </li>
            );
          })}
        </ul>
      </div>
      <div className="mt-2.5 flex items-center justify-center gap-2 text-[11px] font-medium text-fg-muted">
        {(["kick", "twitch"] as const).map((p) => (
          <span
            key={p}
            className="flex items-center gap-1.5 rounded-full border border-border bg-bg px-2.5 py-1"
          >
            <span
              className="flex size-3.5 items-center justify-center rounded-[3px]"
              style={{ backgroundColor: platforms[p].color }}
            >
              <PlatformIcon
                platform={p}
                className={`size-2.5 ${p === "kick" ? "text-black" : "text-white"}`}
              />
            </span>
            {platforms[p].title}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────── */
/* 03 · Clippers post it: your clips everywhere, views climbing         */
/* ─────────────────────────────────────────────────────────────────── */

const POSTS = [
  { clip: 1, net: "tiktok", to: 248_000 },
  { clip: 2, net: "youtube", to: 512_000 },
  { clip: 3, net: "instagram", to: 96_000 },
] as const;

const fmt = (v: number) =>
  v >= 1000 ? `${(v / 1000).toFixed(v >= 100_000 ? 0 : 1)}K` : String(Math.round(v));

export function EverywhereVisual() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(0); // 0 → 1, how far the views have climbed

  useWhileVisible(rootRef, () => {
    if (reducedMotion()) {
      const id = window.setTimeout(() => setT(1), 0);
      return () => window.clearTimeout(id);
    }
    const tl = makeTimeline();
    let raf = 0;
    const loop = () => {
      setT(0);
      const t0 = performance.now();
      const step = (now: number) => {
        const x = Math.min(1, (now - t0) / 2600);
        setT(1 - (1 - x) ** 3);
        if (x < 1) raf = requestAnimationFrame(step);
      };
      tl.at(400, () => (raf = requestAnimationFrame(step)));
      tl.at(5600, loop);
    };
    loop();
    return () => {
      tl.clear();
      cancelAnimationFrame(raf);
    };
  });

  const total = POSTS.reduce((a, p) => a + p.to * t, 0);
  return (
    <div ref={rootRef} aria-hidden="true" className="w-[min(18.5rem,100%)]">
      <ul className="grid grid-cols-3 gap-2">
        {POSTS.map((p, i) => (
          <li
            key={p.net}
            className="relative aspect-[9/16] overflow-hidden rounded-[10px] bg-midnight shadow-[0_18px_30px_-16px_rgb(1_8_43/0.6)]"
            style={{ translate: `0 ${i === 1 ? -10 : 0}px` }}
          >
            {/* The clips themselves, playing (vertical cuts from the stream) */}
            <LazyVideo
              poster={`/media/steps/lacy-post-${p.clip}.webp`}
              sources={[
                {
                  src: `/media/steps/lacy-post-${p.clip}.av1.mp4`,
                  type: 'video/mp4; codecs="av01.0.04M.10"',
                },
                { src: `/media/steps/lacy-post-${p.clip}.h264.mp4`, type: "video/mp4" },
              ]}
              className="absolute inset-0 size-full object-cover"
            />
            <span className="absolute top-1.5 left-1.5 flex size-5 items-center justify-center rounded-[6px] bg-white text-midnight shadow">
              <svg viewBox="0 0 24 24" className="size-3" fill="currentColor">
                <path d={SOCIAL_ICONS[p.net]} />
              </svg>
            </span>
            <span className="absolute inset-x-0 bottom-0 flex items-center gap-1 bg-[linear-gradient(0deg,rgb(0_0_0/0.75),transparent)] px-1.5 pt-5 pb-1.5 text-[11px] font-semibold text-white tabular-nums">
              ▶ {fmt(p.to * t)}
            </span>
          </li>
        ))}
      </ul>
      <div className="ui-window mt-3 flex items-center justify-between rounded-[12px] border border-border bg-bg px-3.5 py-2.5 shadow-[0_24px_48px_-28px_rgb(1_8_43/0.45)]">
        <span className="text-[11px] text-fg-muted">Views on your clips</span>
        <span className="text-[17px] font-semibold tracking-[-0.02em] text-fg tabular-nums">
          {Math.round(total).toLocaleString("en-US")}
        </span>
      </div>
    </div>
  );
}
