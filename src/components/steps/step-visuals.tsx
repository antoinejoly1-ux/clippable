"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { LazyVideo } from "@/components/lazy-video";
import { PlatformIcon, platforms } from "@/components/platform-icons";
import { streamers } from "@/lib/streamers";

/*
 * Three looping product demos for the step cards, after flora.ai's: a real cursor glides
 * between targets (with a touch of motion blur), hovered rows open up, and every state
 * change is eased. Each demo only runs while it is on screen.
 */

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Runs `run` only while `ref` is on screen; `run` returns its own cleanup. */
export function useWhileVisible(ref: React.RefObject<HTMLElement | null>, run: () => () => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let stop: (() => void) | undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !stop) stop = run();
        else if (!e.isIntersecting && stop) {
          stop();
          stop = undefined;
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      stop?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** A tiny scheduler whose timers are all cleared together. */
export function makeTimeline() {
  const timers: number[] = [];
  return {
    at: (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms)),
    clear: () => timers.forEach((t) => window.clearTimeout(t)),
  };
}

/**
 * Moves the demo cursor to a point inside `el`, in the root's local coordinates.
 * Cards scale slightly on hover, so screen pixels are converted back.
 */
function cursorTo(
  root: HTMLElement,
  cursor: HTMLElement,
  el: HTMLElement | null | undefined,
  fx = 0.5,
  fy = 0.5,
) {
  if (!el) return;
  const r = root.getBoundingClientRect();
  const b = el.getBoundingClientRect();
  const k = r.width / root.offsetWidth || 1;
  cursor.style.transform = `translate3d(${(b.left - r.left + b.width * fx) / k}px, ${
    (b.top - r.top + b.height * fy) / k
  }px, 0)`;
  // A brief motion blur while it travels, like a real screen recording.
  cursor.dataset.moving = "true";
  window.setTimeout(() => (cursor.dataset.moving = "false"), 380);
}

const Tick = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 16 16"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="2.6"
  >
    <path d="m3.5 8.5 3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function DemoCursor({
  cursorRef,
  press,
}: {
  cursorRef: React.RefObject<HTMLDivElement | null>;
  press: number;
}) {
  return (
    <div
      ref={cursorRef}
      data-moving="false"
      className="demo-cursor pointer-events-none absolute top-0 left-0 z-20 opacity-0"
    >
      <span key={press} className="block animate-[cursor-click_320ms_ease-out]">
        <svg viewBox="0 0 24 24" className="size-[22px] drop-shadow-[0_3px_6px_rgb(1_8_43/0.35)]">
          <path
            d="M4 2.5v17.2l4.6-4.3 3 6.6 3.1-1.4-3-6.5h6.3L4 2.5Z"
            fill="var(--color-midnight)"
            stroke="white"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </div>
  );
}

/** A checkbox: empty rounded square, filling blue with a tick when picked. */
/** Live and new-clip alerts: lights up once you follow. */
const Bell = ({ on }: { on: boolean }) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    className={`size-3.5 shrink-0 transition-colors duration-200 ${on ? "text-electric" : "text-fg-subtle"}`}
    fill={on ? "currentColor" : "none"}
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0" />
  </svg>
);

/* ─────────────────────────────────────────────────────────────────── */
/* 01 · Set up: an "Add streamers" menu. Rows open on hover and tick    */
/* ─────────────────────────────────────────────────────────────────── */

const pick = (id: string) => streamers.find((s) => s.id === id)!;
const MENU = ["n3on", "lacy", "clavicular", "plaqueboymax", "kaicenat"].map(pick);
/** Who's live in the demo list (the rest show offline). */
const LIVE = new Set(["n3on", "kaicenat"]);
const PICKS = [0, 1, 2, 3, 4]; // the cursor follows every streamer, top to bottom

export function SetupVisual() {
  const rootRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [hover, setHover] = useState<number | null>(null);
  const [picked, setPicked] = useState<number[]>([]);
  const [press, setPress] = useState(0);

  useWhileVisible(rootRef, () => {
    if (reducedMotion()) {
      const t = window.setTimeout(() => setPicked([...PICKS]), 0);
      return () => window.clearTimeout(t);
    }
    const root = rootRef.current!;
    const cursor = cursorRef.current!;
    const tl = makeTimeline();

    const loop = () => {
      setPicked([]);
      setHover(null);
      // Enter from below-left.
      cursor.style.transition = "none";
      cursor.style.opacity = "0";
      cursor.style.transform = `translate3d(-12px, ${root.offsetHeight + 10}px, 0)`;
      let t = 250;
      tl.at(t, () => {
        cursor.style.transition = "";
        cursor.style.opacity = "1";
      });
      PICKS.forEach((row) => {
        tl.at(t + 30, () => {
          cursorTo(root, cursor, rowRefs.current[row], 0.9, 0.32);
          setHover(row);
        });
        t += 760;
        tl.at(t, () => {
          setPress((n) => n + 1);
          setPicked((p) => (p.includes(row) ? p : [...p, row]));
        });
        t += 420;
      });
      // Leave to the right, hold, start over.
      tl.at(t + 200, () => {
        setHover(null);
        cursor.style.transform = `translate3d(${root.offsetWidth + 16}px, ${root.offsetHeight * 0.9}px, 0)`;
        cursor.style.opacity = "0";
      });
      tl.at(t + 2400, loop);
    };
    loop();
    return tl.clear;
  });

  const row = (
    i: number,
    avatar: React.ReactNode,
    title: React.ReactNode,
    sub: React.ReactNode,
  ) => {
    const open = hover === i;
    const on = picked.includes(i);
    return (
      <li
        key={i}
        ref={(el) => {
          rowRefs.current[i] = el;
        }}
        className={`flex items-center gap-2.5 rounded-[8px] px-2 py-1.5 transition-colors duration-300 ${
          open ? "bg-bg-subtle" : ""
        }`}
      >
        {avatar}
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5 truncate text-[13px] font-medium text-fg">
            {title}
          </span>
          <span className="flex items-center gap-1.5 truncate pt-0.5 text-[11px] text-fg-muted">
            {sub}
          </span>
        </span>
        <Bell on={on} />
        <span
          className={`flex h-6 shrink-0 items-center gap-1 rounded-[7px] px-2 text-[11px] font-semibold transition-colors duration-200 ${
            on ? "bg-electric/10 text-royal" : "bg-electric text-white"
          }`}
        >
          {on && <Tick className="size-2.5 animate-[clip-pop_320ms_var(--ease-spring)_both]" />}
          {on ? "Following" : "Follow"}
        </span>
      </li>
    );
  };

  return (
    <div ref={rootRef} className="relative w-[min(20rem,100%)]" aria-hidden="true">
      <div className="ui-window overflow-hidden rounded-[12px] border border-border bg-bg shadow-[0_24px_48px_-28px_rgb(1_8_43/0.45)]">
        <div className="flex items-center justify-between px-3.5 pt-3 pb-1.5 text-[11px]">
          <span className="font-medium text-fg">Following</span>
          <span className="text-fg-muted tabular-nums">{picked.length} streamers</span>
        </div>
        <ul className="px-1.5 pb-1.5">
          {MENU.map((s, i) =>
            row(
              i,
              <span className="relative shrink-0">
                <Image
                  src={s.avatar}
                  alt=""
                  width={28}
                  height={28}
                  className="size-7 rounded-[8px] object-cover"
                />
                {LIVE.has(s.id) && (
                  <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-white bg-live" />
                )}
              </span>,
              <>
                {s.name}
                <span
                  className="flex size-3.5 shrink-0 items-center justify-center rounded-[3px]"
                  style={{ backgroundColor: platforms[s.platform!].color }}
                >
                  <PlatformIcon
                    platform={s.platform!}
                    className={`size-2.5 ${s.platform === "kick" ? "text-black" : "text-white"}`}
                  />
                </span>
              </>,
              LIVE.has(s.id) ? (
                <>
                  <span className="text-live">● Live now</span>
                </>
              ) : (
                "Offline · alerts on"
              ),
            ),
          )}
        </ul>
      </div>
      <DemoCursor cursorRef={cursorRef} press={press} />
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────── */
/* 02 · Clip it: clips are made one by one into a grid                  */
/* ─────────────────────────────────────────────────────────────────── */

const CLIP_TITLES = [
  "Lacy reacts to the new drop",
  "Chat loses it after the clutch",
  "Calls out the whole lobby",
  "Unboxing goes wrong live",
  "The 1v3 nobody expected",
  "Reacts to the trailer",
  "Rage quit, then the comeback",
  "Hits the impossible shot",
];
const SHOWN = 4; // cards in the list at once
const NEXT_MS = 1700; // a new clip lands this often

export function ClipVisual() {
  const rootRef = useRef<HTMLDivElement>(null);
  // How many clips have landed so far; the list shows the newest SHOWN of them.
  const [count, setCount] = useState(SHOWN - 1);

  useWhileVisible(rootRef, () => {
    if (reducedMotion()) return () => {};
    const timer = window.setInterval(() => setCount((c) => c + 1), NEXT_MS);
    return () => window.clearInterval(timer);
  });

  const cards = Array.from({ length: SHOWN }, (_, k) => count - k).filter((n) => n >= 0);

  return (
    <div
      ref={rootRef}
      className="ui-window w-[min(24rem,100%)] overflow-hidden rounded-[12px] border border-border bg-bg shadow-[0_24px_48px_-28px_rgb(1_8_43/0.45)]"
      aria-hidden="true"
    >
      {/* The streamer's page in the portal, as in Live Streams */}
      <div className="flex items-center gap-2 border-b border-border px-3 py-2">
        <Image
          src={pick("lacy").avatar}
          alt=""
          width={22}
          height={22}
          className="size-[22px] rounded-full object-cover"
        />
        <span className="text-[12px] font-semibold text-fg">Lacy</span>
        <span className="flex items-center gap-1 text-[10px] font-medium text-live">
          <span className="size-1.5 animate-live rounded-full bg-live" />
          Live now
        </span>
        <span className="ml-auto rounded-[6px] bg-[color-mix(in_oklab,var(--color-blue)_12%,white)] px-2 py-0.5 text-[10px] font-semibold text-royal">
          ✓ Following
        </span>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] gap-2.5 p-2.5">
        {/* Left: clips arriving in real time, newest on top */}
        <div className="flex min-w-0 flex-col">
          <p className="mb-1.5 flex items-center justify-between px-0.5 text-[10px] text-fg-muted">
            <span className="font-medium text-fg">New clips</span>
            <span className="font-mono tabular-nums">{count + 1}</span>
          </p>
          <ul className="relative flex h-[12.5rem] flex-col gap-1.5 overflow-hidden">
            {cards.map((n, k) => (
              <li
                key={n}
                className={`flex shrink-0 items-center gap-2 rounded-[7px] border border-border bg-bg-subtle p-1.5 ${
                  k === 0 ? "animate-[clip-in_520ms_var(--ease-out-expo)_both]" : ""
                }`}
              >
                <span className="relative aspect-[9/16] w-7 shrink-0 overflow-hidden rounded-[4px] bg-midnight">
                  <Image
                    src={`/media/steps/lacy-clip-${(n % 15) + 1}.webp`}
                    alt=""
                    fill
                    sizes="28px"
                    className="object-cover"
                  />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[10px] leading-tight font-medium text-fg">
                    {CLIP_TITLES[n % CLIP_TITLES.length]}
                  </span>
                  <span className="mt-0.5 flex items-center gap-1 text-[9px] text-fg-muted">
                    {k === 0 ? (
                      <span className="rounded-[3px] bg-live px-1 font-semibold text-white">
                        just now
                      </span>
                    ) : (
                      <span>{k * 2} min ago</span>
                    )}
                    <span>· 0:{String(12 + ((n * 7) % 40)).padStart(2, "0")}</span>
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right: the stream itself */}
        <div className="flex min-w-0 flex-col">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[8px] bg-midnight">
            <LazyVideo
              poster="/media/steps/lacy-stream.webp"
              sources={[
                {
                  src: "/media/steps/lacy-stream.av1.mp4",
                  type: 'video/mp4; codecs="av01.0.04M.10"',
                },
                { src: "/media/steps/lacy-stream.h264.mp4", type: "video/mp4" },
              ]}
              className="absolute inset-0 size-full object-cover"
            />
            <p className="absolute top-1.5 left-1.5 flex items-center gap-1 rounded-[3px] bg-live px-1.5 py-0.5 font-mono text-[8px] font-semibold tracking-[0.08em] text-white uppercase">
              <span className="size-1 animate-live rounded-full bg-white" />
              Live
            </p>
            <p className="absolute top-1.5 right-1.5 rounded-[3px] bg-midnight/70 px-1.5 py-0.5 font-mono text-[8px] text-white tabular-nums backdrop-blur">
              22.4K
            </p>
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-[10px] text-fg-muted">
            <span className="clip-scan relative h-1 flex-1 overflow-hidden rounded-full bg-bg-subtle" />
            Clipping live
          </p>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────── */
/* 03 · Post: the portal's download dialog — pick a format, download    */
/* ─────────────────────────────────────────────────────────────────── */

type DlPhase = "pick" | "vertical" | "downloading" | "done";

export function PostVisual() {
  const rootRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const verticalRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<DlPhase>("pick");
  const [press, setPress] = useState(0);

  useWhileVisible(rootRef, () => {
    if (reducedMotion()) {
      const t = window.setTimeout(() => setPhase("done"), 0);
      return () => window.clearTimeout(t);
    }
    const root = rootRef.current!;
    const cursor = cursorRef.current!;
    const tl = makeTimeline();
    const loop = () => {
      setPhase("pick");
      cursor.style.transition = "none";
      cursor.style.opacity = "0";
      cursor.style.transform = `translate3d(${root.offsetWidth * 0.8}px, ${root.offsetHeight + 10}px, 0)`;
      tl.at(300, () => {
        cursor.style.transition = "";
        cursor.style.opacity = "1";
        cursorTo(root, cursor, verticalRef.current, 0.55, 0.6);
      });
      tl.at(1150, () => {
        setPress((n) => n + 1);
        setPhase("vertical");
      });
      tl.at(1700, () => cursorTo(root, cursor, buttonRef.current, 0.6, 0.6));
      tl.at(2500, () => {
        setPress((n) => n + 1);
        setPhase("downloading");
      });
      tl.at(3900, () => setPhase("done"));
      tl.at(4300, () => {
        cursor.style.transform = `translate3d(${root.offsetWidth + 16}px, ${root.offsetHeight * 0.85}px, 0)`;
        cursor.style.opacity = "0";
      });
      tl.at(6800, loop);
    };
    loop();
    return tl.clear;
  });

  const vertical = phase !== "pick";
  const opt = (on: boolean) =>
    `flex flex-col rounded-[8px] border px-2.5 py-1.5 text-left transition-colors duration-200 ${
      on ? "border-electric bg-electric/[0.07]" : "border-border bg-bg"
    }`;

  return (
    <div ref={rootRef} className="relative w-[min(18.5rem,100%)]" aria-hidden="true">
      <div className="ui-window overflow-hidden rounded-[12px] border border-border bg-bg p-3 shadow-[0_24px_48px_-28px_rgb(1_8_43/0.45)]">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-semibold text-fg">Download clip</span>
          <span className="flex size-5 items-center justify-center rounded-[5px] border border-border text-[11px] text-fg-muted">
            ✕
          </span>
        </div>

        <p className="mt-2.5 text-[10px] font-medium text-fg-muted">Format</p>
        <div className="mt-1 grid grid-cols-2 gap-1.5 text-[10.5px] font-semibold">
          <span className={`${opt(!vertical)} items-center`}>Landscape 16:9</span>
          <span ref={verticalRef} className={`${opt(vertical)} items-center`}>
            Vertical 9:16
          </span>
        </div>

        {/* Preview: the frame reshapes to the chosen format */}
        <div className="mt-2.5 flex h-[7rem] items-center justify-center rounded-[8px] bg-bg-subtle">
          <div
            className="relative overflow-hidden rounded-[6px] bg-midnight shadow-[0_10px_20px_-12px_rgb(1_8_43/0.6)] transition-[width,height] duration-500 ease-out-expo"
            style={vertical ? { width: 58, height: 102 } : { width: 182, height: 102 }}
          >
            <Image
              src="/media/steps/lacy-stream.webp"
              alt=""
              fill
              sizes="220px"
              className="object-cover"
            />
          </div>
        </div>
        <p className="mt-1.5 truncate text-[10px] text-fg-muted">
          Lacy reacts to the new drop · {vertical ? "Vertical 9:16" : "Full frame 16:9"}
        </p>

        <span
          ref={buttonRef}
          className="relative mt-2 flex h-8 items-center justify-center overflow-hidden rounded-[8px] bg-electric text-[12px] font-semibold text-white"
        >
          {/* Progress fills the button while the clip downloads */}
          <span
            className="absolute inset-y-0 left-0 bg-royal transition-[width] ease-linear"
            style={{
              width: phase === "downloading" || phase === "done" ? "100%" : "0%",
              transitionDuration: phase === "downloading" ? "1300ms" : "0ms",
            }}
          />
          <span className="relative flex items-center gap-1.5">
            {phase === "done" && (
              <Tick className="size-3.5 animate-[clip-pop_320ms_var(--ease-spring)_both]" />
            )}
            {phase === "done"
              ? "Downloaded"
              : phase === "downloading"
                ? "Downloading…"
                : "Download clip"}
          </span>
        </span>
      </div>
      <DemoCursor cursorRef={cursorRef} press={press} />
    </div>
  );
}
