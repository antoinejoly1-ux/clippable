"use client";

import Image from "next/image";
import { Fragment, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { storyClips, storyTiles } from "@/lib/story";
import { TikTokChrome } from "@/components/story/tiktok-chrome";
import { streamers } from "@/lib/streamers";

/*
 * Hero + scroll story.
 *
 * Load:   letters reveal, the period lands, the CTA rises, then a gap opens in
 *         "Make clips ▶ instantly." and the 4:3 player springs in.
 * Scroll: the player leaves the headline and takes the full screen → it is cut in half
 *         top to bottom and into four across → each piece becomes its own vertical clip.
 *         White throughout; everything moves vertically.
 */
const T = {
  copyOut: [0, 0.1],
  grow: [0, 0.26],
  cut: [0.27, 0.33],
  morph: [0.32, 0.46],
  clipsIn: [0.36, 0.48],
  send: [0.5, 0.72],
  split: [0.74, 0.88],
  text: [0.77, 0.86],
} as const;

const INTRO_MS = 2400; // how long the load animation keeps the player glued to its slot

type Range = readonly [number, number];
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p: number, [a, b]: Range) => clamp((p - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = (t: number) => 1 - (1 - t) ** 3;

const roundedRect = (x: number, y: number, w: number, h: number, r: number) => {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  if (rr === 0) return `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
  return `M${x + rr} ${y}H${x + w - rr}A${rr} ${rr} 0 0 1 ${x + w} ${y + rr}V${y + h - rr}A${rr} ${rr} 0 0 1 ${x + w - rr} ${y + h}H${x + rr}A${rr} ${rr} 0 0 1 ${x} ${y + h - rr}V${y + rr}A${rr} ${rr} 0 0 1 ${x + rr} ${y}Z`;
};

const SIDES = ["clipper", "streamer"] as const;
const N = storyTiles.length; // tiles in the DOM; how many show depends on the screen

type Audience = "clipper" | "streamer";

/** Hero copy for each side of the marketplace. The switch flips between them. */
const HERO: Record<
  Audience,
  {
    title: string;
    lead: string;
    /** Words after the player. On phones each group after the first starts a new line. */
    tail: string[];
    /** Phones: start a new line before the player (the lead fills the first line). */
    breakBeforeSlot?: boolean;
    sub: React.ReactNode;
    cta: string;
    proof: [string, string];
  }
> = {
  clipper: {
    title: "Clips in real time.",
    lead: "Clips",
    tail: ["in", "real time"],
    sub: (
      <>
        Clippable turns Twitch and Kick streams into{" "}
        <strong className="font-semibold text-fg">unlimited</strong>, ready‑to‑post clips in real
        time. No limits, no credits, no restrictions.
      </>
    ),
    cta: "Start clipping now",
    proof: ["100+ streamer campaigns", "on Kick and Twitch"],
  },
  streamer: {
    title: "Automatic clipping.",
    lead: "Automatic",
    tail: ["clipping"],
    breakBeforeSlot: true,
    sub: "Go live as usual. Clippable clips every stream in real time and hands your best moments to clippers, who post them everywhere.",
    cta: "Apply as a streamer",
    proof: ["Kai Cenat and 100+ streamers", "already getting clipped"],
  },
};

/* ── Clipper / streamer switch, and its variations (preview: ?switch=…) ─────────────────── */

type SwitchProps = { value: Audience; onChange: (a: Audience) => void };
const SWITCH_OPTIONS: { id: Audience; label: string; sub: string }[] = [
  { id: "clipper", label: "Clipper", sub: "Earn per view" },
  { id: "streamer", label: "Streamer", sub: "Get clipped" },
];
const noSubscribe = () => () => {};

/** Arrow keys flip the side; focus follows. Shared by every variant. */
const switchKeys =
  (value: Audience, onChange: (a: Audience) => void) => (e: React.KeyboardEvent<HTMLElement>) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    const next = value === "clipper" ? "streamer" : "clipper";
    onChange(next);
    (e.currentTarget.querySelector(`[data-id="${next}"]`) as HTMLElement | null)?.focus();
  };

/** One radio per side. Variants only change what wraps and decorates them. */
function SideRadio({
  o,
  value,
  onChange,
  className,
  children,
}: SwitchProps & {
  o: (typeof SWITCH_OPTIONS)[number];
  className: string;
  children?: React.ReactNode;
}) {
  const on = value === o.id;
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      tabIndex={on ? 0 : -1}
      data-id={o.id}
      // Like a toggle (as on the live site): clicking either side goes to the other one.
      onClick={() => onChange(value === "clipper" ? "streamer" : "clipper")}
      className={`switch-label relative z-[1] select-none [-webkit-tap-highlight-color:transparent] ${className}`}
    >
      {children ?? o.label}
    </button>
  );
}

function AudienceSwitch(props: SwitchProps) {
  const variant = useSyncExternalStore(
    noSubscribe,
    () => document.documentElement.dataset.switch ?? "nudge",
    () => "nudge",
  );
  if (variant === "sentence") return <SentenceSwitch {...props} />;
  if (variant === "toggle") return <ToggleSwitch {...props} />;
  if (variant === "rec" || variant === "scrub") return <TrackSwitch {...props} kind={variant} />;
  return <PillSwitch {...props} variant={variant} />;
}

/** The black pill (pill · iam · nudge · peek · ghost). */
function PillSwitch({ value, onChange, variant }: SwitchProps & { variant: string }) {
  const faces = streamers.slice(0, 3);
  return (
    <div
      role="radiogroup"
      aria-label="Show Clippable for"
      // Like a toggle: the labels flip it themselves; a click on the pill's edge does too.
      onClick={(e) => {
        if (e.target === e.currentTarget) onChange(value === "clipper" ? "streamer" : "clipper");
      }}
      className="audience-switch hero-rise pointer-events-auto relative grid grid-cols-2 rounded-[14px] border border-white/80 bg-white/55 p-1 shadow-[0_10px_30px_-18px_rgb(1_8_43/0.4)] backdrop-blur-md [animation-delay:60ms]"
      onKeyDown={switchKeys(value, onChange)}
    >
      <span
        aria-hidden="true"
        className="switch-thumb absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-[10px] bg-midnight shadow-[0_6px_16px_-6px_rgb(1_8_43/0.6)]"
      />
      {SWITCH_OPTIONS.map((o) => (
        <SideRadio
          key={o.id}
          o={o}
          value={value}
          onChange={onChange}
          className="flex h-11 items-center justify-center gap-2 rounded-[10px] px-5 text-[15px] font-medium whitespace-nowrap transition-[color,scale] duration-300 active:scale-[0.96] sm:px-6"
        >
          {variant === "pill" ? o.label : `I\u2019m a ${o.id}`}
          {variant === "peek" && (
            // Who's on the other side: faces for streamers, clip frames for clippers.
            <span aria-hidden="true" className="sw-peek">
              {(o.id === "streamer"
                ? faces.map((f) => f.avatar)
                : [1, 3, 5].map((n) => `/media/clips/n3on-${n}.webp`)
              ).map((src) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={src}
                  src={src}
                  alt=""
                  className={o.id === "streamer" ? "sw-peek-face" : "sw-peek-clip"}
                />
              ))}
              {o.id === "streamer" && <span className="sw-peek-live" />}
            </span>
          )}
        </SideRadio>
      ))}
      {variant === "ghost" && <GhostCursor />}
    </div>
  );
}

/** A macOS pointer that glides over, turns into the hand on the target, presses, and leaves. */
function GhostCursor() {
  return (
    <span aria-hidden="true" className="sw-ghost">
      <svg viewBox="0 0 24 24" className="sw-ghost-arrow">
        <path
          d="M5.5 2.5v16.2l3.9-3.7 2.6 6 2.7-1.2-2.6-5.8h5.4z"
          fill="#000"
          stroke="#fff"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
      <svg viewBox="0 0 24 24" className="sw-ghost-hand">
        <path
          d="M9.2 3.6c0-.9.7-1.6 1.6-1.6s1.6.7 1.6 1.6V10c.1-.8.8-1.3 1.5-1.3.9 0 1.5.7 1.5 1.5v.7c.2-.6.8-1 1.4-1 .9 0 1.5.7 1.5 1.5v.9c.2-.5.7-.8 1.3-.8.8 0 1.4.6 1.4 1.5v4.2c0 3.4-2.6 6-6 6h-1.7c-2 0-3.5-.8-4.7-2.4l-3.5-4.8c-.5-.7-.3-1.7.4-2.1.7-.4 1.5-.3 2 .3l1.7 2.1z"
          fill="#fff"
          stroke="#000"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="M12.4 10.4v3.6M15 11.2v2.8M17.9 12.2v1.8"
          stroke="#000"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

/**
 * "I'm a… [Clipper ●]": one iOS-style toggle in brand blue (royal, for the small white label). Clipper is on (blue, knob right);
 * Streamer is off (white, knob left). The ghost pointer taps the knob until it's been used.
 */
function ToggleSwitch({ value, onChange }: SwitchProps) {
  const streamer = value === "streamer";
  return (
    <div className="audience-switch sw-toggle-wrap hero-rise pointer-events-auto flex items-center gap-2.5 [animation-delay:60ms]">
      <span aria-hidden="true" className="text-[15px] font-medium text-fg-muted">
        I&rsquo;m a&hellip;
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={streamer}
        aria-label="I'm a streamer"
        data-id="toggle"
        onClick={() => onChange(streamer ? "clipper" : "streamer")}
        className="sw-toggle select-none [-webkit-tap-highlight-color:transparent]"
      >
        <span aria-hidden="true" className="sw-toggle-label sw-toggle-clip">
          Clipper
        </span>
        <span aria-hidden="true" className="sw-toggle-label sw-toggle-stream">
          Streamer
        </span>
        <span aria-hidden="true" className="sw-toggle-knob" />
        <GhostCursor />
      </button>
    </div>
  );
}

/** "I'm a [Clipper ⇅]": a sentence the visitor completes; the word rolls to tease the other. */
function SentenceSwitch({ value, onChange }: SwitchProps) {
  const other = value === "clipper" ? "streamer" : "clipper";
  return (
    <div
      role="radiogroup"
      aria-label="Show Clippable for"
      className="audience-switch sw-sentence hero-rise pointer-events-auto flex items-center gap-2.5 [animation-delay:60ms]"
      onKeyDown={switchKeys(value, onChange)}
    >
      <span className="text-[17px] font-medium text-fg-muted">I&rsquo;m a</span>
      <span className="sw-roll" onClick={() => onChange(other)}>
        <span className="sw-roll-track">
          {SWITCH_OPTIONS.map((o) => (
            <SideRadio
              key={o.id}
              o={o}
              value={value}
              onChange={() => {}}
              className="flex h-11 w-full items-center justify-center px-4 text-[16px] font-semibold"
            />
          ))}
        </span>
        <svg aria-hidden="true" viewBox="0 0 16 16" className="sw-roll-icon" fill="none">
          <path
            d="M5 6l3-3 3 3M5 10l3 3 3-3"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </div>
  );
}

/**
 * Scrubber: the playhead can be dragged along the timeline (and follows the finger), then
 * settles on the nearer side when let go. A tap without a drag just flips the side.
 */
const SCRUB_RUN = 86; // px the knob travels from one end to the other
function scrubDrag(value: Audience, onChange: (a: Audience) => void) {
  let x0 = 0;
  let from = 0;
  let at = 0;
  let moved = false;
  const set = (el: HTMLElement, t: number) => el.style.setProperty("--scrub", t.toFixed(3));
  return {
    onPointerDown(e: React.PointerEvent<HTMLElement>) {
      if (e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      x0 = e.clientX;
      from = at = value === "streamer" ? 1 : 0;
      moved = false;
    },
    onPointerMove(e: React.PointerEvent<HTMLElement>) {
      const el = e.currentTarget;
      if (!el.hasPointerCapture(e.pointerId)) return;
      const dx = e.clientX - x0;
      if (!moved && Math.abs(dx) < 4) return;
      if (!moved) {
        moved = true;
        el.classList.add("is-drag");
        document.documentElement.dataset.switched = "true"; // the teaser stops once touched
      }
      at = Math.min(1, Math.max(0, from + dx / SCRUB_RUN));
      set(el, at);
    },
    onPointerUp(e: React.PointerEvent<HTMLElement>) {
      const el = e.currentTarget;
      if (!el.hasPointerCapture(e.pointerId)) return;
      el.releasePointerCapture(e.pointerId);
      el.classList.remove("is-drag");
      el.style.removeProperty("--scrub");
      const next: Audience = !moved
        ? value === "clipper"
          ? "streamer"
          : "clipper"
        : at > 0.5
          ? "streamer"
          : "clipper";
      if (next !== value) onChange(next);
    },
    onPointerCancel(e: React.PointerEvent<HTMLElement>) {
      e.currentTarget.classList.remove("is-drag");
      e.currentTarget.style.removeProperty("--scrub");
    },
  };
}

/** Clipper [ control ] Streamer, where the control is a record toggle or a video scrubber. */
function TrackSwitch({ value, onChange, kind }: SwitchProps & { kind: "rec" | "scrub" }) {
  const other = value === "clipper" ? "streamer" : "clipper";
  return (
    <div
      role="radiogroup"
      aria-label="Show Clippable for"
      className={`audience-switch sw-track sw-${kind} hero-rise pointer-events-auto flex items-center gap-1 rounded-[16px] border border-white/80 bg-white/55 px-2 py-1.5 shadow-[0_10px_30px_-18px_rgb(1_8_43/0.4)] backdrop-blur-md [animation-delay:60ms]`}
      onKeyDown={switchKeys(value, onChange)}
    >
      <SideRadio
        o={SWITCH_OPTIONS[0]}
        value={value}
        onChange={onChange}
        className="h-10 px-3 text-[15px] font-medium"
      />
      <span
        aria-hidden="true"
        className="sw-ctl"
        {...(kind === "scrub" ? scrubDrag(value, onChange) : { onClick: () => onChange(other) })}
      >
        <span className="sw-fill" />
        <span className="sw-knob">
          <span className="sw-knob-dot" />
        </span>
        {kind === "rec" && (
          <>
            <span className="sw-ctl-txt sw-ctl-clip">CLIP</span>
            <span className="sw-ctl-txt sw-ctl-live">LIVE</span>
          </>
        )}
      </span>
      <SideRadio
        o={SWITCH_OPTIONS[1]}
        value={value}
        onChange={onChange}
        className="h-10 px-3 text-[15px] font-medium"
      />
    </div>
  );
}

const REVEAL_PARTS =
  ".hero-reveal, .hero-cover, .hero-cover-dot, .hero-dot, .hero-letter, .hero-slot";
/**
 * The headline reveal's animations, found in one pass over the subtree. (Asking each letter
 * for its own animations costs a style recalculation per letter, which stalls phones.)
 */
const revealAnims = (wrap: Element) =>
  wrap
    .getAnimations({ subtree: true })
    .filter((a) => (a.effect as KeyframeEffect | null)?.target?.matches(REVEAL_PARTS));

/** Letter-by-letter reveal. Visual only: the h1 carries the real text in an sr-only span. */
function Letters({ text, delay }: { text: string; delay: number }) {
  return (
    <span aria-hidden="true" className="inline-block whitespace-nowrap">
      {[...text].map((ch, i) => (
        <span
          key={i}
          className="hero-letter inline-block"
          style={{ animationDelay: `${delay + i * 32}ms` }}
        >
          {ch === " " ? "\u00a0" : ch}
        </span>
      ))}
    </span>
  );
}

/** The stream and clips each side's story is told with. */
const STORY_MEDIA = {
  clipper: { hero: "/media/hero-n3on3", poster: "/media/hero-n3on3-poster.webp", clips: "n3on" },
  streamer: { hero: "/media/kai-stream", poster: "/media/kai-stream-poster.webp", clips: "kai" },
} as const;

export function ClipStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLSpanElement>(null);
  // Split layout (variant): the player starts in a frame beside the copy instead of the headline.
  const frameRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const promptRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<SVGSVGElement>(null);
  const overlayPathRef = useRef<SVGPathElement>(null);
  const tileRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tileVideoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const textRef = useRef<HTMLParagraphElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const followRef = useRef<(ms?: number) => void>(() => {});
  const seen = useRef(new Set<Audience>()); // sides whose headline has already played its intro
  const heldAnims = useRef<Animation[]>([]);
  const [audience, setAudience] = useState<Audience>("clipper");
  const media = STORY_MEDIA[audience];
  // The side last asked for. State only catches up once the wipe applies it, so quick taps
  // must be compared against this, or a tap during a switch is dropped as "already there".
  const target = useRef<Audience>("clipper");
  const [swapped, setSwapped] = useState(false);

  // The inline script in layout.tsx sets the theme before first paint and CSS shows the
  // right copy, so React only needs to catch its state up (no visual change).
  useEffect(() => {
    seen.current.add(
      document.documentElement.dataset.audience === "streamer" ? "streamer" : "clipper",
    );
    if (document.documentElement.dataset.audience === "streamer") {
      target.current = "streamer";
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with pre-paint theme
      setAudience("streamer");
    }
  }, []);
  useEffect(() => {
    document.documentElement.dataset.audience = audience;
  }, [audience]);
  // Each side has its own stream and clips. A <video> doesn't pick up new <source>s on its
  // own, so after a switch each one reloads and, if it was playing, carries on.
  const mediaFor = useRef<Audience>("clipper");
  useEffect(() => {
    if (mediaFor.current === audience) return;
    mediaFor.current = audience;
    for (const v of [heroVideoRef.current, ...tileVideoRefs.current]) {
      if (!v) continue;
      const playing = !v.paused;
      if (v.dataset.poster) v.poster = v.poster ? v.dataset.poster : "";
      v.load();
      if (playing) v.play().catch(() => {});
    }
  }, [audience]);

  // While the wipe plays, the browser sends every click to the page root (the snapshot is on
  // top), so a quick tap on the switch would be lost. Hand it to the button under the pointer.
  const wipeRef = useRef<object | null>(null);
  useEffect(() => {
    const root = document.documentElement;
    const inside = (r: DOMRect, e: MouseEvent) =>
      e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    const onClick = (e: MouseEvent) => {
      if (!wipeRef.current || e.target !== root) return;
      for (const btn of root.querySelectorAll<HTMLElement>(".audience-switch [data-id]")) {
        const box = btn.closest(".audience-switch")!.getBoundingClientRect();
        if (inside(box, e) && inside(btn.getBoundingClientRect(), e)) return btn.click();
      }
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  const switchAudience = (next: Audience) => {
    if (next === target.current) return;
    target.current = next;
    document.documentElement.dataset.switched = "true"; // the teasers stop once they've tried it
    try {
      localStorage.setItem("audience", next);
      // Keep the address in step with the side: "/" for clippers, "/streamers" for streamers.
      const path = location.pathname;
      if (path === "/" || path === "/streamers")
        history.replaceState(
          history.state,
          "",
          (next === "streamer" ? "/streamers" : "/") + location.hash,
        );
    } catch {}
    const root = document.documentElement;
    const toRight = next === "streamer";
    // A side's first appearance plays the full intro (reveal, then the player's slot opening
    // up between the words). After that, switching only changes the theme and the words.
    const first = !seen.current.has(next);
    seen.current.add(next);
    const apply = () => {
      root.dataset.audience = next;
      flushSync(() => {
        setSwapped(true);
        setAudience(next);
      });
      const held = root.querySelector<HTMLElement>(".hero-title-wrap");
      held?.classList.toggle("hero-quiet", !first);
      if (!first) return;
      // Hold the new headline hidden until the page wipe has finished.
      if (held) {
        held.classList.add("hero-hold");
        // Drop the finished reveal's fill so the hold can actually hide the words.
        revealAnims(held).forEach((an) => {
          an.cancel();
          heldAnims.current.push(an);
        });
      }
    };
    // The headline replays its opening reveal (the dot runs across and becomes the period).
    const replay = () => {
      if (!first) return;
      const wrap = root.querySelector<HTMLElement>(".hero-title-wrap");
      if (!wrap) return;
      wrap.classList.add("hero-replay");
      wrap.classList.remove("hero-hold");
      // Same keyframes as the first reveal, so restart them explicitly (a class change
      // alone doesn't replay an animation whose name hasn't changed).
      // Cancelled animations drop out of getAnimations(), so replay the ones we held.
      const anims = new Set(heldAnims.current);
      heldAnims.current = [];
      revealAnims(wrap).forEach((a) => anims.add(a));
      anims.forEach((a) => {
        a.cancel();
        a.play();
      });
    };
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => {
        finished: Promise<void>;
        ready: Promise<void>;
      };
    };
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // A wipe already playing shows the live page, so a switch mid-wipe just applies in it
    // (starting a second view transition on top of the first crashes the tab).
    if (!doc.startViewTransition || still || wipeRef.current) {
      apply();
      replay();
    } else {
      // The new side sweeps in from the switch's direction: right for Streamer, left for Clipper.
      root.dataset.wipe = toRight ? "right" : "left";
      const vt = doc.startViewTransition(apply);
      wipeRef.current = vt;
      vt.ready.then(() => {
        root.animate(
          { clipPath: [toRight ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)", "inset(0 0 0 0)"] },
          {
            duration: 520,
            easing: "cubic-bezier(0.7, 0, 0.25, 1)",
            fill: "both",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      });
      // Start the reveal as the wipe lands, so it is always seen in full.
      window.setTimeout(replay, 430);
      vt.finished.finally(() => {
        if (wipeRef.current !== vt) return; // a newer switch took over
        wipeRef.current = null;
        delete root.dataset.wipe;
      });
    }
    // The words change width (and on a first appearance the slot reopens), so the player
    // follows its slot until that settles.
    requestAnimationFrame(() => followRef.current(first ? 2400 : 900));
  };
  const checkRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const copy = copyRef.current;
    const slot = slotRef.current;
    const box = boxRef.current;
    const heroVideo = heroVideoRef.current;
    const overlay = overlayRef.current;
    const overlayPath = overlayPathRef.current;
    if (!section || !stage || !copy || !slot || !box || !heroVideo || !overlay || !overlayPath)
      return;

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = reducedQuery.matches;

    let W = 0;
    let H = 0;
    let mobile = false;
    let short = false;
    let headerH = 64;
    let lastBox = "";
    let lastLive = "";
    const postTimers: number[] = [];
    let visibleN = 8;
    let lastOverlay = "x";
    let textRatio = 0; // statement width per px of font size, on one line
    let disposed = false;
    let slotRect = { x: 0, y: 0, w: 0, h: 0, r: 0 };
    let slotRadius = 12;
    let lastP = -1;
    let raf = 0;
    let introRaf = 0;
    let inView = false;
    let tilesLoaded = false;
    let tilesPlaying = false;
    let heroPlaying = false;

    const playSafe = (v: HTMLVideoElement) => {
      const res = v.play();
      if (res) res.catch(() => {});
    };
    const setHeroPlaying = (on: boolean) => {
      if (on === heroPlaying) return;
      heroPlaying = on;
      if (on) playSafe(heroVideo);
      else heroVideo.pause();
    };
    const setTilesPlaying = (on: boolean) => {
      if (on && !tilesLoaded) {
        // Posters and video are only fetched once the story gets close, keeping the first load light.
        tilesLoaded = true;
        tileVideoRefs.current.forEach((v) => {
          if (!v) return;
          if (v.dataset.poster) v.poster = v.dataset.poster;
          v.preload = "auto";
        });
      }
      if (on === tilesPlaying) return;
      tilesPlaying = on;
      tileVideoRefs.current.forEach((v, i) => {
        if (!v) return;
        if (on && i < visibleN) playSafe(v);
        else v.pause();
      });
    };

    const measureSlot = () => {
      // Measure with the copy's scroll transform removed, so the slot is always found
      // where it sits at rest, even if the page loads part-way down.
      // (Only touched when there is a transform: each toggle costs a style recalc per frame.)
      const prev = copy.style.transform;
      const moved = prev !== "" && prev !== "none";
      if (moved) copy.style.transform = "none";
      const s = stage.getBoundingClientRect();
      const frame = frameRef.current;
      const target = frame && frame.offsetWidth > 0 ? frame : slot;
      const r = target.getBoundingClientRect();
      if (moved) copy.style.transform = prev;
      slotRect = {
        x: r.left - s.left,
        y: r.top - s.top,
        w: r.width,
        h: r.height,
        r:
          target === slot
            ? slotRadius
            : parseFloat(getComputedStyle(target).borderTopLeftRadius) || 12,
      };
    };
    const measure = () => {
      W = stage.clientWidth;
      H = stage.clientHeight;
      // Grid shape follows the screen's shape, so landscape phones get the wide layout.
      mobile = W < 768 && H >= W;
      short = H < 520;
      // The fixed header is 64px, or 80px from sm up. Read it so the full-screen player clears it.
      headerH = document.querySelector<HTMLElement>("header > div")?.offsetHeight ?? 64;
      const st = textRef.current;
      if (st) {
        st.style.fontSize = "100px";
        st.style.whiteSpace = "nowrap";
        st.style.width = "auto";
        st.style.display = "inline-grid";
        textRatio = st.offsetWidth / 100;
        st.style.display = "";
      }
      overlay.setAttribute("viewBox", `0 0 ${W} ${H}`);
      slotRadius = parseFloat(getComputedStyle(slot).borderTopLeftRadius) || 12;
      measureSlot();
      lastP = -1;
      lastBox = "";
      lastLive = "";
    };

    const render = (p: number) => {
      /* ── 1 · The player leaves the headline and grows, centred on white ── */
      const out = seg(p, T.copyOut);
      copy.style.opacity = String(1 - out);
      copy.style.transform = `translate3d(0, ${-24 * out}px, 0) scale(${lerp(1, 0.97, out)})`;
      // Faded, not hidden: the H1, switch and CTA stay in the accessibility tree.
      if (glowRef.current) glowRef.current.style.opacity = String(1 - seg(p, [0, 0.12]));
      if (cueRef.current) {
        cueRef.current.style.opacity = String(1 - seg(p, [0, 0.03]));
        // display:none stops the looping cue animation; opacity 0 alone does not.
        cueRef.current.style.display = p > 0.03 ? "none" : "";
      }

      const g = easeInOut(seg(p, T.grow));
      const pad = mobile ? 12 : 24;
      const top = headerH + (short ? 8 : mobile ? 12 : 16);
      // "Full screen": the whole viewport below the nav, minus a small margin.
      const full = { x: pad, y: top, w: W - 2 * pad, h: H - top - pad };
      const bx = lerp(slotRect.x, full.x, g);
      const by = lerp(slotRect.y, full.y, g);
      const bw = lerp(slotRect.w, full.w, g);
      const bh = lerp(slotRect.h, full.h, g);
      const br = lerp(slotRect.r, mobile ? 14 : 18, g);
      // Only touch the player when it actually changes (each write can cost a layout).
      const boxKey = `${bx.toFixed(1)}|${by.toFixed(1)}|${bw.toFixed(1)}|${bh.toFixed(1)}|${br.toFixed(1)}`;
      if (boxKey !== lastBox) {
        lastBox = boxKey;
        box.style.transform = `translate3d(${bx}px, ${by}px, 0)`;
        box.style.width = `${bw}px`;
        box.style.height = `${bh}px`;
        box.style.borderRadius = `${br}px`;
      }
      box.style.opacity = slotRect.w > 1 ? "1" : "0";
      // The live badge: a red dot on the small player, growing into "LIVE" as it opens,
      // then gone as the cut starts.
      const liveKey = `${g.toFixed(3)}|${seg(p, T.cut).toFixed(3)}`;
      if (liveKey !== lastLive) {
        lastLive = liveKey;
        box.style.setProperty("--g", g.toFixed(3));
        box.style.setProperty("--cut", easeOut(seg(p, [T.grow[1], T.cut[0] + 0.02])).toFixed(3));
      }
      // The slot's dark fill is only a stand-in until the player is drawn over it.
      if (slotRect.w > 1) {
        slot.style.backgroundColor = "transparent";
        slot.style.backgroundImage = "none";
      }

      /* ── 2 · Cut into a grid (2 rows × 4 across; 4 × 2 on phones) ─────── */
      // Big screens (16" laptops and up) get a 5 × 2 grid; everything else 4 × 2, phones 2 × 4.
      const cols = mobile ? 3 : W >= 1600 ? 5 : 4;
      const n = cols * 2;
      const rows = Math.ceil(n / cols);
      const c = easeInOut(seg(p, T.cut));
      const m = easeInOut(seg(p, T.morph));
      const cutGap = lerp(0, mobile ? 8 : 14, c);
      const pw = (full.w - cutGap * (cols - 1)) / cols;
      const ph = (full.h - cutGap * (rows - 1)) / rows;

      /* ── 3 · Each piece becomes a vertical 9:16 clip ─────────────────── */
      const G = mobile ? 10 : 18;
      const clipH0 = Math.min(
        (full.h - G * (rows - 1)) / rows,
        (((full.w - G * (cols - 1)) / cols) * 16) / 9,
      );
      /* ── 5 · Then the clips shrink a little and the rows part around a statement ── */
      const sp = easeInOut(seg(p, T.split));
      const TG = short ? 56 : mobile ? 96 : 150; // the gap that opens between the middle rows
      const clipH1 = Math.min(clipH0 * 0.84, (full.h - G * (rows - 1) - TG) / rows);
      const clipH = lerp(clipH0, clipH1, sp);
      const extra = TG * sp;
      const clipW = (clipH * 9) / 16;
      const gridW = cols * clipW + (cols - 1) * G;
      const gridH = rows * clipH + (rows - 1) * G + extra;
      const gx = (W - gridW) / 2;
      const gy = full.y + (full.h - gridH) / 2;
      const half = rows / 2;
      const radius = lerp(mobile ? 8 : 12, mobile ? 10 : 12, m);
      const fadeIn = seg(p, T.clipsIn);
      const k = seg(p, T.send);

      let d = "";
      visibleN = n;
      for (let i = 0; i < N; i++) {
        if (i >= n) {
          const t = tileRefs.current[i];
          if (t && t.style.visibility !== "hidden") {
            t.style.visibility = "hidden";
            t.style.opacity = "0";
            tileVideoRefs.current[i]?.pause();
          }
          continue;
        }
        const col = i % cols;
        const row = Math.floor(i / cols);
        const rowY = gy + row * (clipH + G) + (row >= half ? extra : 0);
        const x = lerp(full.x + col * (pw + cutGap), gx + col * (clipW + G), m);
        const y = lerp(full.y + row * (ph + cutGap), rowY, m);
        const w = lerp(pw, clipW, m);
        const h = lerp(ph, clipH, m);
        if (c > 0) d += roundedRect(x, y, w, h, radius);

        const tile = tileRefs.current[i];
        if (!tile) continue;
        const o = easeOut(seg(fadeIn, [i * 0.06, i * 0.06 + 0.5]));
        // The tile frame shows as soon as the cut starts; its own clip fades in on top.
        tile.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        tile.style.width = `${w}px`;
        tile.style.height = `${h}px`;
        tile.style.borderRadius = `${radius}px`;
        tile.style.opacity = o > 0 ? "1" : "0";
        tile.style.visibility = o > 0 ? "visible" : "hidden";
        const tv = tileVideoRefs.current[i];
        if (tv) tv.style.opacity = String(o);

        /* ── 4 · Posting: "Post Video" shows for a moment, then the blue tick ──── */
        // Reaching a clip starts its post; the button then holds for a beat on a timer, so it
        // reads at any scroll speed (the story autoplays in a few seconds).
        const startAt = (i / n) * 0.7;
        const check = checkRefs.current[i];
        if (check) {
          const want = k > startAt ? "on" : "idle";
          if (want === "idle" && check.dataset.state !== "idle") {
            window.clearTimeout(postTimers[i]);
            check.dataset.state = "idle";
          } else if (want === "on" && check.dataset.state === "idle") {
            check.dataset.state = "sending";
            window.clearTimeout(postTimers[i]);
            postTimers[i] = window.setTimeout(() => {
              if (check.dataset.state === "sending") check.dataset.state = "done";
            }, 1100);
          }
          // Never wider than ~half the tile, so it fits on small or short screens.
          const size = Math.min(mobile ? 48 : 56, w * 0.5);
          check.style.width = check.style.height = `${size}px`;
          check.style.margin = `${-size / 2}px 0 0 ${-size / 2}px`;
        }
      }

      const text = textRef.current;
      if (text) {
        const t = seg(p, T.text);
        const midY = gy + half * clipH + (half - 1) * G + (G + extra) / 2;
        // Sized to span the clip grid exactly: one line where it fits, two on narrow screens.
        const gridW1 = cols * ((clipH1 * 9) / 16) + (cols - 1) * G;
        const one = textRatio ? (gridW1 / textRatio) * 0.98 : 48;
        const twoLines = one < 30;
        // Narrow screens: two lines across the screen width, sized to fit the gap between rows.
        const wide = W - 40;
        const size = twoLines
          ? Math.min(textRatio ? ((wide * 1.6) / textRatio) * 0.95 : 36, (TG + G) * 0.4)
          : Math.min(one, TG * 0.78);
        text.style.fontSize = `${size}px`;
        text.style.whiteSpace = twoLines ? "normal" : "nowrap";
        text.style.width = `${twoLines ? wide : gridW1}px`;
        text.style.opacity = String(t);
        // Lands with a slight settle: rises 18px as it fades in.
        text.style.transform = `translate3d(0, ${midY + (1 - easeOut(t)) * 18}px, 0) translateY(-50%)`;
        text.style.visibility = t > 0 ? "visible" : "hidden";
      }

      // White cuts: the page shows through everywhere except the pieces.
      // Once every clip has faded in it covers the player and the cut-out mask, so both
      // switch off: no full-screen mask redraw or video decode for the rest of the story.
      const covered = fadeIn >= 1;
      box.style.visibility = covered ? "hidden" : "visible";
      const od = c > 0 && !covered ? `M0 0H${W}V${H}H0Z${d}` : "";
      if (od !== lastOverlay) {
        lastOverlay = od;
        overlayPath.setAttribute("d", od);
      }

      if (!reduced) {
        setHeroPlaying(inView && fadeIn < 1);
        setTilesPlaying(inView && p > T.cut[0] - 0.05);
      }
    };

    const progress = () => {
      const rect = section.getBoundingClientRect();
      const distance = section.offsetHeight - H;
      return reduced || distance <= 0 ? 0 : clamp(-rect.top / distance);
    };
    const update = () => {
      raf = 0;
      const p = progress();
      if (p !== lastP) {
        render(p);
        lastP = p;
      }
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    // During the load animation the slot opens up, so the player follows it frame by frame.
    const introStart = performance.now();
    let followUntil = introStart + INTRO_MS;
    const intro = () => {
      measureSlot();
      render(progress());
      introRaf = performance.now() < followUntil ? requestAnimationFrame(intro) : 0;
    };
    followRef.current = (ms = 900) => {
      followUntil = performance.now() + ms;
      if (!introRaf) introRaf = requestAnimationFrame(intro);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (!inView) {
          setHeroPlaying(false);
          setTilesPlaying(false);
        } else {
          lastP = -1;
          schedule();
        }
      },
      { rootMargin: "50px 0px" },
    );
    io.observe(section);

    const ro = new ResizeObserver(() => {
      measure();
      schedule();
    });
    ro.observe(stage);
    ro.observe(slot);
    if (frameRef.current) ro.observe(frameRef.current);

    const onReducedChange = () => {
      reduced = reducedQuery.matches;
      if (reduced) {
        setHeroPlaying(false);
        setTilesPlaying(false);
      }
      lastP = -1;
      schedule();
    };
    reducedQuery.addEventListener("change", onReducedChange);

    const showVideo = () => heroVideo.setAttribute("data-ready", "true");
    heroVideo.addEventListener("playing", showVideo);

    measure();
    update();
    introRaf = requestAnimationFrame(intro);
    window.addEventListener("scroll", schedule, { passive: true });

    /*
     * The story follows the scroll, as the visitor drives it. If they stop part-way (say, on
     * the live player) and don't carry on, it nudges itself to the end after a short pause;
     * any scroll takes over again. At the end, "Unlimited clips." reads for a beat and then
     * becomes "While it's happening live."; the page then scrolls on as normal.
     */
    type Glide = { scrollTo: (y: number, o: object) => void };
    const glide = () => (window as unknown as { __lenis?: Glide }).__lenis;
    const END = T.text[1]; // the statement, fully in
    let msg: "a" | "b" = "a";
    const setMsg = (m: "a" | "b") => {
      if (msg === m) return;
      msg = m;
      if (textRef.current) textRef.current.dataset.msg = m;
    };
    let nudge = 0;
    let hint = 0;
    let swap = 0;
    const SWAP_AT = END + 0.03;
    const HINT_MS = 1500; // a "keep scrolling" prompt if they stop part-way
    const NUDGE_MS = 4500; // and if they still don't, the story finishes itself
    const showHint = (on: boolean) => {
      const el = promptRef.current;
      if (el && el.dataset.show !== String(on)) el.dataset.show = String(on);
    };
    const onScrollStory = () => {
      window.clearTimeout(nudge);
      window.clearTimeout(hint);
      showHint(false);
      const p = progress();
      // The statement: swaps a beat after the story lands, swaps back when scrolled up.
      // Scrolling on swaps it while the story is still pinned, so it's read before it leaves.
      if (p >= SWAP_AT) {
        window.clearTimeout(swap);
        setMsg("b");
      } else if (p >= END - 0.01) {
        if (msg === "a" && !swap) swap = window.setTimeout(() => setMsg("b"), 750);
      } else {
        window.clearTimeout(swap);
        swap = 0;
        if (p < END - 0.04) setMsg("a");
      }
      if (reduced) return;
      if (p <= 0.004 || p >= END - 0.004) return;
      const midway = () => {
        const q = progress();
        return q > 0.004 && q < END - 0.004;
      };
      hint = window.setTimeout(() => midway() && showHint(true), HINT_MS);
      nudge = window.setTimeout(() => {
        if (!midway()) return;
        const q = progress();
        const distance = section.offsetHeight - H;
        glide()?.scrollTo(section.offsetTop + END * distance, {
          duration: Math.max(0.9, (END - q) * 3.6),
          easing: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2),
        });
      }, NUDGE_MS);
    };
    window.addEventListener("scroll", onScrollStory, { passive: true });
    if (textRef.current) textRef.current.dataset.msg = "a";
    document.fonts?.ready.then(() => {
      if (disposed) return;
      measure();
      schedule();
    });

    return () => {
      disposed = true;
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("scroll", onScrollStory);
      window.clearTimeout(nudge);
      window.clearTimeout(hint);
      window.clearTimeout(swap);
      reducedQuery.removeEventListener("change", onReducedChange);
      heroVideo.removeEventListener("playing", showVideo);
      io.disconnect();
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
      if (introRaf) cancelAnimationFrame(introRaf);
      postTimers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  return (
    <>
      <section
        ref={sectionRef}
        aria-labelledby="hero-title"
        className="story-section relative h-[420svh] motion-reduce:h-svh"
      >
        <span id="how" aria-hidden="true" className="absolute top-[120svh]" />
        <div ref={stageRef} className="sticky top-0 h-svh overflow-hidden bg-bg">
          {/* A squeezed blue ellipse pressing down from the top; fades as the story starts. */}
          <div ref={glowRef} aria-hidden="true" className="absolute inset-0 z-0 overflow-hidden">
            <div className="hero-sky absolute inset-0" />
            <div className="hero-grain absolute inset-0" />
          </div>
          {/* Media layer: the player, the cuts and the clips */}
          <div className="absolute inset-0 z-20 overflow-hidden">
            <div
              ref={boxRef}
              className="absolute top-0 left-0 overflow-hidden bg-midnight opacity-0 will-change-transform"
            >
              <Image
                src={media.poster}
                alt=""
                fill
                preload
                fetchPriority="high"
                sizes="(min-width: 768px) 70vw, 100vw"
                className="object-cover object-[64%_50%] md:object-center"
              />
              <video
                ref={heroVideoRef}
                muted
                loop
                playsInline
                preload="metadata"
                aria-hidden="true"
                className="hero-video absolute inset-0 size-full object-cover object-[64%_50%] opacity-0 transition-opacity duration-700 data-[ready=true]:opacity-100 md:object-center"
              >
                {/* Phones get a 640×360 cut; desktop 960×540. AV1 first, H.264 fallback.
                    Both stream progressively (faststart), so playback starts long before the
                    file finishes downloading. */}
                <source
                  media="(max-width: 767px)"
                  src={`${media.hero}.m.av1.mp4`}
                  type='video/mp4; codecs="av01.0.05M.10"'
                />
                <source
                  media="(max-width: 767px)"
                  src={`${media.hero}.m.h264.mp4`}
                  type="video/mp4"
                />
                <source src={`${media.hero}.av1.mp4`} type='video/mp4; codecs="av01.0.05M.10"' />
                <source src={`${media.hero}.h264.mp4`} type="video/mp4" />
              </video>
              <p aria-hidden="true" className="hero-live">
                <span className="hero-live-dot" />
                <span className="hero-live-text">Live</span>
              </p>
            </div>

            <svg
              ref={overlayRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 size-full"
              preserveAspectRatio="none"
            >
              <path ref={overlayPathRef} fill="var(--bg)" fillRule="evenodd" />
            </svg>

            {storyTiles.map((clip, i) => (
              <div
                key={clip.key}
                ref={(el) => {
                  tileRefs.current[i] = el;
                }}
                aria-hidden="true"
                className="[container-type:inline-size] invisible absolute top-0 left-0 overflow-hidden bg-midnight opacity-0 will-change-transform"
              >
                <video
                  ref={(el) => {
                    tileVideoRefs.current[i] = el;
                  }}
                  muted
                  loop
                  playsInline
                  preload="none"
                  data-poster={`/media/clips/${media.clips}-${clip.id}.webp`}
                  className="size-full object-cover"
                >
                  {/* Phones get a 270×480 set: tiles render ~100px wide there. */}
                  <source
                    media="(max-width: 767px)"
                    src={`/media/clips/${media.clips}-${clip.id}.m.av1.mp4`}
                    type='video/mp4; codecs="av01.0.04M.10"'
                  />
                  <source
                    media="(max-width: 767px)"
                    src={`/media/clips/${media.clips}-${clip.id}.m.h264.mp4`}
                    type="video/mp4"
                  />
                  <source
                    src={`/media/clips/${media.clips}-${clip.id}.av1.mp4`}
                    type='video/mp4; codecs="av01.0.05M.10"'
                  />
                  <source
                    src={`/media/clips/${media.clips}-${clip.id}.h264.mp4`}
                    type="video/mp4"
                  />
                </video>
                <div
                  ref={(el) => {
                    checkRefs.current[i] = el;
                  }}
                  data-state="idle"
                  className="send-check absolute top-1/2 left-1/2 z-10 size-12"
                >
                  {/* Post Video → pressed → the same button, posted, with a tick */}
                  <span className="post-btn">
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M12 15V4m0 0L7.5 8.5M12 4l4.5 4.5M4 14v3.5A2.5 2.5 0 0 0 6.5 20h11a2.5 2.5 0 0 0 2.5-2.5V14" />
                    </svg>
                    Post Video
                  </span>
                  {/* Same button, now posted: a white tick strokes in */}
                  <span className="post-btn post-done">
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="m5 12.5 4.5 4.5L19 7.5" pathLength={1} />
                    </svg>
                    Posted
                  </span>
                </div>
                <TikTokChrome clip={clip.id} />
              </div>
            ))}
          </div>

          {/* Hero copy, centred. The player sits in the headline's slot. */}
          <div
            ref={copyRef}
            data-hero-copy
            onFocus={() => {
              // Keyboard users tabbing into the faded hero copy get scrolled back to it.
              if (window.scrollY > 0)
                (
                  window as unknown as { __lenis?: { scrollTo: (y: number, o: object) => void } }
                ).__lenis?.scrollTo(0, { duration: 0.6 });
            }}
            className="hero-copy pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center px-4 pt-20 text-center [@media(max-height:520px)]:pt-14"
          >
            <div className="hero-col flex flex-col items-center">
              <AudienceSwitch value={audience} onChange={switchAudience} />
              <h1
                id="hero-title"
                className="mt-7 text-[clamp(2.5rem,min(8.4vw,15svh),9.5rem)] leading-[0.9] font-semibold tracking-[-0.055em] text-fg max-md:text-[min(calc((100vw_-_2rem)/5.4),6rem)] [@media(max-height:520px)]:mt-3"
              >
                {/* Real text for crawlers and screen readers; the animated letters are aria-hidden. */}
                {SIDES.map((k) => (
                  <span key={k} data-side={k} className="sr-only">
                    {HERO[k].title}
                  </span>
                ))}
                {/* A dot leads the reveal left to right, then becomes the full stop (desktop). */}
                <span className="hero-title-wrap relative inline-block">
                  <span
                    className={`hero-reveal relative inline-flex flex-wrap items-center justify-center ${
                      swapped ? "hero-swap" : ""
                    }`}
                  >
                    {/* Both sides are in the HTML; CSS shows the visitor's from the first frame. */}
                    {SIDES.map((k) => (
                      <span key={k} data-side={k} className="contents">
                        <Letters text={HERO[k].lead} delay={swapped ? 0 : 150} />
                      </span>
                    ))}
                    {SIDES.map((k) =>
                      HERO[k].breakBeforeSlot ? (
                        <span
                          key={k}
                          data-side={k}
                          aria-hidden="true"
                          className="h-0 basis-full md:hidden"
                        />
                      ) : null,
                    )}
                    <span
                      ref={slotRef}
                      aria-hidden="true"
                      className="hero-slot inline-block h-[0.8em] shrink-0 overflow-hidden rounded-[0.12em] bg-midnight"
                    />
                    <span aria-hidden="true" className="hero-gap hidden w-[0.26em]" />
                    {/* The words after the player, in groups: on phones a group after the first
                        starts its own line ("Clips [player] in / real time."). The full stop
                        rides on the last group. */}
                    {SIDES.map((k) =>
                      HERO[k].tail.map((words, j, all) => (
                        <Fragment key={`${k}-${j}`}>
                          {j > 0 && (
                            <span
                              data-side={k}
                              aria-hidden="true"
                              className="h-0 basis-full md:hidden"
                            />
                          )}
                          <span
                            data-side={k}
                            className={`inline-flex items-baseline ${j > 0 ? "md:ml-[0.24em]" : ""}`}
                          >
                            <Letters
                              text={words}
                              delay={420 + all.slice(0, j).join(" ").length * 32}
                            />
                            {j === all.length - 1 && (
                              <span aria-hidden="true" className="hero-dot inline-block">
                                .
                              </span>
                            )}
                          </span>
                        </Fragment>
                      )),
                    )}
                  </span>
                  <span aria-hidden="true" className="hero-cover">
                    <span className="hero-cover-dot" />
                  </span>
                </span>
              </h1>

              {/* Both descriptions share one cell: the visitor's shows, the other only holds
                the height, so the two sides are exactly the same size. Two lines on desktop. */}
              <div className="mt-6 grid max-w-[min(62ch,100%)] text-[clamp(1rem,1.3vw,1.2rem)] leading-snug [@media(max-height:520px)]:hidden">
                {SIDES.map((k) => (
                  <p
                    key={k}
                    data-soft-side={k}
                    className={`${swapped ? "swap-in" : "hero-rise [animation-delay:950ms]"} text-balance text-fg-muted [grid-area:1/1]`}
                  >
                    {HERO[k].sub}
                  </p>
                ))}
              </div>

              {/* No CTA here (client): the header's button is the one call to action. */}
              <div className="hero-cta mt-8 inline-flex flex-col items-stretch [@media(max-height:520px)]:mt-5">
                <div className="hero-rise flex items-center gap-3 [animation-delay:1150ms] [@media(max-height:520px)]:hidden">
                  <span aria-hidden="true" className="flex -space-x-2">
                    {[
                      ...streamers.filter((x) => x.id === "kaicenat"),
                      ...streamers.filter((x) => x.id !== "kaicenat"),
                    ]
                      .slice(0, 5)
                      .map((st) => (
                        <Image
                          key={st.id}
                          src={st.avatar}
                          alt=""
                          width={32}
                          height={32}
                          className="size-8 rounded-full object-cover ring-2 ring-white"
                        />
                      ))}
                  </span>
                  {SIDES.map((k) => (
                    <p
                      key={k}
                      data-side={k}
                      className={`text-left text-sm leading-snug text-fg-muted ${swapped ? "swap-in" : ""}`}
                    >
                      <span className="font-medium text-fg">{HERO[k].proof[0]}</span> <br />
                      {HERO[k].proof[1]}
                    </p>
                  ))}
                </div>
              </div>
            </div>
            {/* Split layout: the live player waits here, beside the copy. */}
            <div ref={frameRef} aria-hidden="true" className="hero-frame hidden" />
          </div>

          {/* The statement that appears as the rows part */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-30 px-6 text-center">
            <p
              ref={textRef}
              data-msg="a"
              className="story-msg invisible mx-auto grid place-items-center leading-[1.02] font-medium tracking-[-0.045em] text-balance text-fg opacity-0"
            >
              <span className="story-msg-a">Unlimited clips.</span>
              <span className="story-msg-b">While it&apos;s happening live.</span>
            </p>
          </div>

          <div
            ref={cueRef}
            aria-hidden="true"
            className="hero-rise absolute bottom-6 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-2.5 [animation-delay:1300ms] motion-reduce:hidden"
          >
            <span className="relative block h-14 w-[2px] overflow-hidden rounded-full bg-fg/12">
              <span className="absolute inset-x-0 top-0 h-6 animate-[scroll-cue_1.6s_var(--ease-out-expo)_infinite] rounded-full bg-electric" />
            </span>
          </div>
          {/* Shown if the visitor stops part-way through the story */}
          <div
            ref={promptRef}
            aria-hidden="true"
            data-show="false"
            className="story-prompt pointer-events-none absolute inset-x-0 bottom-[12%] z-40 mx-auto flex w-fit flex-col items-center gap-3 text-[clamp(1.05rem,1.6vw,1.35rem)] font-semibold tracking-[-0.01em] text-white [text-shadow:0_2px_12px_rgb(0_0_0/0.55)]"
          >
            <span className="story-prompt-arrow flex size-14 items-center justify-center rounded-[18px] border-2 border-white/90 bg-white/15 shadow-[0_12px_30px_-10px_rgb(0_0_0/0.6)] backdrop-blur-md">
              <svg viewBox="0 0 16 16" className="size-6" fill="none" aria-hidden="true">
                <path
                  d="M8 3v9m0 0L4 8m4 4 4-4"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            Keep scrolling
          </div>
        </div>
      </section>

      <StaticStory />
    </>
  );
}

/** Reduced-motion version: the clips, laid out as a normal section. */
function StaticStory() {
  return (
    <section
      aria-label="Clips made instantly"
      className="hidden px-5 py-16 motion-reduce:block sm:px-10"
    >
      <p className="mx-auto mb-10 max-w-[18ch] text-center text-3xl font-medium tracking-[-0.04em] text-balance sm:text-5xl">
        While it&apos;s happening live.
      </p>
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-3 sm:grid-cols-4">
        {storyClips.map((clip) => (
          <div
            key={clip.id}
            className="relative aspect-[9/16] overflow-hidden rounded-xl bg-midnight"
          >
            <Image
              src={`/media/clips/n3on-${clip.id}.webp`}
              alt=""
              fill
              sizes="(min-width: 640px) 25vw, 50vw"
              className="object-cover"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
