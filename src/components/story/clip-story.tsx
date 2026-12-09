"use client";

import Image from "next/image";
import { Fragment, useEffect, useRef, useState } from "react";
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
  // Streamer side: the full-screen stream docks into the portal's Live Streams view…
  dock: [0.27, 0.42],
  panel: [0.3, 0.4],
} as const;

/** Streamer side: clips that arrive in the portal's Recent clips list (newest on top). */
const PORTAL_CLIPS = [
  "Kai can't stop laughing",
  "The whole room loses it",
  "Surprise guest walks in",
  "Calls out the entire stream",
  "The moment everyone clipped",
  "Chat goes crazy",
];
/** Streamer side: where the story can be nudged to (the stream has docked by then). */
const STREAMER_END = 0.5;

/** The stream each side's story is told with. */
const STORY_STREAM = {
  clipper: { base: "/media/hero-n3on3", poster: "/media/hero-n3on3-poster.webp" },
  // Kai's stream, cropped above its burned-in captions (client).
  streamer: { base: "/media/kai-stream", poster: "/media/kai-stream-poster.webp" },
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
    proof: ["100+ streamer campaigns", "on Kick and Twitch"],
  },
  streamer: {
    title: "Automatic clipping.",
    lead: "Automatic",
    tail: ["clipping"],
    breakBeforeSlot: true,
    sub: "Go live as usual. Clippable clips every stream in real time and hands your best moments to clippers, who post them everywhere.",
    proof: ["Kai Cenat and 100+ streamers", "already getting clipped"],
  },
};

/** The faces beside the hero's proof line: Kai first (the streamer side names him), then the rest. */
const PROOF_FACES = [
  ...streamers.filter((x) => x.id === "kaicenat"),
  ...streamers.filter((x) => x.id !== "kaicenat"),
].slice(0, 5);

/**
 * "I'm a clipper / I'm a streamer": a sliding thumb inside a pill track. Until the visitor
 * switches once, the thumb springs toward the other side every few seconds (see .switch-thumb).
 */
function AudienceSwitch({
  value,
  onToggle,
}: {
  value: Audience;
  /** Go to the other side (from the side last asked for, so quick taps alternate). */
  onToggle: () => void;
}) {
  const options: { id: Audience; label: string }[] = [
    { id: "clipper", label: "I\u2019m a clipper" },
    { id: "streamer", label: "I\u2019m a streamer" },
  ];
  return (
    <div
      role="radiogroup"
      aria-label="Show Clippable for"
      // Like a toggle: a click anywhere on the switch (either label, or its edge) goes to the
      // other side, even on the side that's already chosen.
      onClick={onToggle}
      className="audience-switch hero-rise pointer-events-auto relative grid grid-cols-2 rounded-[14px] border border-white/80 bg-white/55 p-1 shadow-[0_10px_30px_-18px_rgb(1_8_43/0.4)] backdrop-blur-md [animation-delay:1000ms]"
      onKeyDown={(e) => {
        if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
          e.preventDefault();
          const next = value === "clipper" ? "streamer" : "clipper";
          onToggle();
          (e.currentTarget.querySelector(`[data-id="${next}"]`) as HTMLElement | null)?.focus();
        }
      }}
    >
      {/* The thumb slides under the chosen option. */}
      <span
        aria-hidden="true"
        className="switch-thumb absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-[10px] bg-[linear-gradient(180deg,#3f80ff_0%,#1f55e0_55%,var(--color-royal)_100%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_8px_20px_-8px_rgb(0_97_255/0.8)]"
      />
      {options.map((o) => {
        const on = value === o.id;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            data-id={o.id}
            className={`relative z-[1] h-11 rounded-[10px] px-5 text-[15px] font-medium whitespace-nowrap transition-[color,scale] duration-300 select-none [-webkit-tap-highlight-color:transparent] active:scale-[0.96] sm:px-6 ${"switch-label"}`}
          >
            {o.label}
          </button>
        );
      })}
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

export function ClipStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLSpanElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const promptRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<SVGSVGElement>(null);
  const overlayPathRef = useRef<SVGPathElement>(null);
  const tileRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tileVideoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const textRef = useRef<HTMLParagraphElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);
  const portalListRef = useRef<HTMLDivElement>(null);
  const portalInfoRef = useRef<HTMLDivElement>(null);
  const portalCountRef = useRef<HTMLSpanElement>(null);
  const portalCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const portalFlashRef = useRef<HTMLSpanElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const followRef = useRef<(ms?: number) => void>(() => {});
  const seen = useRef(new Set<Audience>()); // sides whose headline has already played its intro
  const heldAnims = useRef<Animation[]>([]);
  const [audience, setAudience] = useState<Audience>("clipper");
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
  // The stream itself changes with the side (N3on for clippers, Kai for streamers).
  const stream = STORY_STREAM[audience];
  const firstStream = useRef(true);
  useEffect(() => {
    if (firstStream.current) {
      firstStream.current = false;
      if (audience === "clipper") return; // the HTML already holds the clipper stream
    }
    const v = heroVideoRef.current;
    if (!v) return;
    v.removeAttribute("data-ready");
    v.load();
    if (v.dataset.want === "1") v.play().catch(() => {});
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
    document.documentElement.dataset.switched = "true"; // the itch stops once they've tried it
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
      heroVideo.dataset.want = on ? "1" : "0";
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
      const r = slot.getBoundingClientRect();
      if (moved) copy.style.transform = prev;
      slotRect = { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height, r: slotRadius };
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

    /** Streamer side: where the panel puts the stream, the clip list and the row under the stream. */
    const portalLayout = (f: { x: number; y: number; w: number; h: number }) => {
      const pad = mobile ? 10 : 16;
      const infoH = mobile ? 54 : 64;
      const gap = mobile ? 10 : 14;
      if (!mobile) {
        const listW = clamp(f.w * 0.34, 260, 430);
        const sx = f.x + listW + pad + gap;
        const sy = f.y + pad;
        const sw = f.w - listW - pad * 2 - gap;
        const sh = Math.min((sw * 9) / 16, f.h - pad * 2 - infoH - gap);
        return {
          stream: { x: sx, y: sy, w: sw, h: sh },
          list: { x: f.x + pad, y: sy, w: listW, h: f.h - pad * 2 },
          info: { x: sx, y: sy + sh + gap, w: sw, h: infoH },
        };
      }
      const sw = f.w - pad * 2;
      const sh = (sw * 9) / 16;
      const sy = f.y + pad;
      const infoY = sy + sh + gap;
      const listY = infoY + infoH + gap;
      return {
        stream: { x: f.x + pad, y: sy, w: sw, h: sh },
        info: { x: f.x + pad, y: infoY, w: sw, h: infoH },
        list: { x: f.x + pad, y: listY, w: sw, h: f.y + f.h - pad - listY },
      };
    };
    let lastArrived = -1;
    let feedCount = 0;
    let feedTimer = 0;
    const FEED_MS = 620; // a new clip lands this often once the stream has docked
    const showArrived = (arrived: number) => {
      if (arrived === lastArrived) return;
      lastArrived = arrived;
      portalCardRefs.current.forEach((card, j) => {
        if (!card) return;
        card.dataset.on = String(j < arrived);
        card.dataset.newest = String(j === arrived - 1);
        card.style.setProperty("--slot", String(Math.max(0, arrived - 1 - j)));
      });
      if (portalCountRef.current) portalCountRef.current.textContent = String(arrived);
      // "+1 clip" pops on the stream row with each new clip.
      const fl = portalFlashRef.current;
      if (fl && arrived > 0) {
        fl.classList.remove("portal-flash-on");
        void fl.offsetWidth;
        fl.classList.add("portal-flash-on");
      }
      // The statement: "Your stream, clipped automatically." until every clip is in, then
      // "Ready to post." a beat later.
      window.clearTimeout(msgTimer);
      const t = textRef.current;
      if (t && arrived < PORTAL_CLIPS.length) t.dataset.msg = "a";
      else if (t) msgTimer = window.setTimeout(() => (t.dataset.msg = "b"), 700);
    };
    let msgTimer = 0;
    let lastPortal = "";
    const place = (
      el: HTMLElement | null,
      r: { x: number; y: number; w: number; h: number },
      o: { x: number; y: number },
    ) => {
      if (!el) return;
      el.style.transform = `translate3d(${r.x - o.x}px, ${r.y - o.y}px, 0)`;
      el.style.width = `${r.w}px`;
      el.style.height = `${r.h}px`;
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
      // Streamer side: after growing, the stream docks into the portal's Live Streams view.
      const sm = document.documentElement.dataset.audience === "streamer";
      // At the end the panel slides down to make room for the statement above it.
      const band = mobile ? 92 : 112;
      const ts = sm ? easeOut(seg(p, T.panel)) : 0;
      const pf = { x: full.x, y: full.y + band * ts, w: full.w, h: full.h - band * ts };
      const pl = sm ? portalLayout(pf) : null;
      const dk = pl ? easeInOut(seg(p, T.dock)) : 0;
      const fx = pl ? lerp(bx, pl.stream.x, dk) : bx;
      const fy = pl ? lerp(by, pl.stream.y, dk) : by;
      const fw = pl ? lerp(bw, pl.stream.w, dk) : bw;
      const fh = pl ? lerp(bh, pl.stream.h, dk) : bh;
      const fr = pl ? lerp(br, 12, dk) : br;
      // Only touch the player when it actually changes (each write can cost a layout).
      const boxKey = `${fx.toFixed(1)}|${fy.toFixed(1)}|${fw.toFixed(1)}|${fh.toFixed(1)}|${fr.toFixed(1)}`;
      if (boxKey !== lastBox) {
        lastBox = boxKey;
        box.style.transform = `translate3d(${fx}px, ${fy}px, 0)`;
        box.style.width = `${fw}px`;
        box.style.height = `${fh}px`;
        box.style.borderRadius = `${fr}px`;
      }
      box.style.opacity = slotRect.w > 1 ? "1" : "0";
      // The live badge: a red dot on the small player, growing into "LIVE" as it opens,
      // then gone as the cut starts.
      const liveKey = `${g.toFixed(3)}|${seg(p, T.cut).toFixed(3)}|${sm}`;
      if (liveKey !== lastLive) {
        lastLive = liveKey;
        box.style.setProperty("--g", g.toFixed(3));
        // The streamer side keeps its LIVE badge: the stream stays on screen.
        const cutV = sm ? 0 : easeOut(seg(p, [T.grow[1], T.cut[0] + 0.02]));
        box.style.setProperty("--cut", cutV.toFixed(3));
      }
      // The slot's dark fill is only a stand-in until the player is drawn over it.
      if (slotRect.w > 1) {
        slot.style.backgroundColor = "transparent";
        slot.style.backgroundImage = "none";
      }

      const portal = portalRef.current;
      if (pl && portal) {
        /* ── Streamer side: the portal fades in around the docked stream ── */
        const po = easeOut(seg(p, T.panel));
        const pKey = `${pf.x}|${pf.y.toFixed(1)}|${pf.w}|${pf.h.toFixed(1)}|${po.toFixed(3)}`;
        if (pKey !== lastPortal) {
          lastPortal = pKey;
          portal.style.transform = `translate3d(${pf.x}px, ${pf.y}px, 0)`;
          portal.style.width = `${pf.w}px`;
          portal.style.height = `${pf.h}px`;
          portal.style.opacity = String(po);
          portal.style.visibility = po > 0 ? "visible" : "hidden";
          place(portalListRef.current, pl.list, pf);
          place(portalInfoRef.current, pl.info, pf);
        }
        // Clips come through one after another, newest on top. Once the stream has docked
        // they keep coming on their own (one scroll is enough); scrolling back resets them.
        if (p >= T.dock[1] - 0.01) {
          if (!feedTimer && feedCount < PORTAL_CLIPS.length) {
            const tick = () => {
              feedCount += 1;
              showArrived(feedCount);
              feedTimer = feedCount < PORTAL_CLIPS.length ? window.setTimeout(tick, FEED_MS) : 0;
            };
            feedTimer = window.setTimeout(tick, feedCount === 0 ? 150 : FEED_MS);
          }
        } else if (feedCount > 0 || feedTimer) {
          window.clearTimeout(feedTimer);
          feedTimer = 0;
          feedCount = 0;
          showArrived(0);
        }
        // Nothing of the clipper story shows here.
        for (let i = 0; i < N; i++) {
          const t = tileRefs.current[i];
          if (t && t.style.visibility !== "hidden") {
            t.style.visibility = "hidden";
            t.style.opacity = "0";
            tileVideoRefs.current[i]?.pause();
          }
        }
        if (lastOverlay !== "") {
          lastOverlay = "";
          overlayPath.setAttribute("d", "");
        }
        box.style.visibility = "visible";
        const text = textRef.current;
        if (text) {
          // "Your stream, clipped automatically." then "Ready to post.", in the band above.
          const size = mobile ? 27 : 48;
          text.style.fontSize = `${size}px`;
          text.style.whiteSpace = mobile ? "normal" : "nowrap";
          text.style.width = `${W - 32}px`;
          text.style.opacity = String(ts);
          text.style.transform = `translate3d(0, ${full.y + (band * ts) / 2 - 4 + (1 - ts) * 14}px, 0) translateY(-50%)`;
          text.style.visibility = ts > 0 ? "visible" : "hidden";
        }
        if (!reduced) {
          setHeroPlaying(inView);
          setTilesPlaying(false);
        }
        return;
      }
      if (portal && portal.style.visibility !== "hidden") {
        portal.style.visibility = "hidden";
        portal.style.opacity = "0";
        lastPortal = "";
        window.clearTimeout(feedTimer);
        feedTimer = 0;
        feedCount = 0;
        showArrived(0);
        window.clearTimeout(msgTimer);
        if (textRef.current) textRef.current.dataset.msg = "a";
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
    const html = document.documentElement;
    const glide = () => (window as unknown as { __lenis?: Glide }).__lenis;
    const END = T.text[1]; // the statement, fully in
    const msgNow = () => textRef.current?.dataset.msg ?? "a";
    const setMsg = (m: "a" | "b") => {
      if (msgNow() === m) return;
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
      const streamer = html.dataset.audience === "streamer";
      const end = streamer ? STREAMER_END : END;
      // The statement: swaps a beat after the story lands, swaps back when scrolled up.
      // Scrolling on swaps it while the story is still pinned, so it's read before it leaves.
      // (The streamer side's statement follows its clips instead.)
      if (streamer) {
        // handled by the clip feed
      } else if (p >= SWAP_AT) {
        window.clearTimeout(swap);
        setMsg("b");
      } else if (p >= END - 0.01) {
        if (msgNow() === "a" && !swap) swap = window.setTimeout(() => setMsg("b"), 750);
      } else {
        window.clearTimeout(swap);
        swap = 0;
        if (p < END - 0.04) setMsg("a");
      }
      if (reduced) return;
      if (p <= 0.004 || p >= end - 0.004) return;
      const midway = () => {
        const q = progress();
        return q > 0.004 && q < end - 0.004;
      };
      hint = window.setTimeout(() => midway() && showHint(true), HINT_MS);
      nudge = window.setTimeout(() => {
        if (!midway()) return;
        const q = progress();
        const distance = section.offsetHeight - H;
        glide()?.scrollTo(section.offsetTop + end * distance, {
          duration: Math.max(0.9, (end - q) * 3.6),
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
      window.clearTimeout(feedTimer);
      window.clearTimeout(msgTimer);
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
            {/* Streamer side: a simple portal view the stream docks into. Clips arrive on
                the left; the row under the stream says who's live and pops with each clip. */}
            <div
              ref={portalRef}
              aria-hidden="true"
              className="story-portal invisible absolute top-0 left-0 overflow-hidden rounded-[20px] border border-border bg-bg-subtle opacity-0 will-change-transform"
            >
              {/* New clips, arriving */}
              <div
                ref={portalListRef}
                className="absolute top-0 left-0 flex flex-col overflow-hidden rounded-[14px] border border-border bg-bg p-3 sm:p-4"
              >
                <div className="flex items-center justify-between px-1 pb-3">
                  <p className="text-[17px] font-semibold tracking-[-0.01em] text-fg sm:text-[19px]">
                    New clips
                  </p>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-[14px] font-semibold text-fg tabular-nums">
                    <span ref={portalCountRef}>0</span>
                  </span>
                </div>
                <div className="relative min-h-0 flex-1">
                  {PORTAL_CLIPS.map((title, j) => (
                    <div
                      key={title}
                      ref={(el) => {
                        portalCardRefs.current[j] = el;
                      }}
                      data-on="false"
                      className="portal-card absolute inset-x-0 top-0 flex items-center gap-3 rounded-[12px] border border-border bg-bg-subtle p-2 sm:gap-4"
                    >
                      <span className="relative aspect-video w-[44%] max-w-[10rem] shrink-0 overflow-hidden rounded-[8px] bg-midnight">
                        <Image
                          src={`/media/story/kai-clip-${j + 1}.webp`}
                          alt=""
                          fill
                          sizes="160px"
                          className="object-cover"
                        />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[14px] leading-snug font-semibold text-fg sm:text-[16px]">
                          {title}
                        </span>
                        <span className="portal-new mt-1.5 inline-flex items-center gap-1 rounded-full bg-success px-2 py-0.5 text-[11px] font-semibold text-white sm:text-[12px]">
                          <svg
                            viewBox="0 0 12 12"
                            className="size-2.5"
                            fill="none"
                            aria-hidden="true"
                          >
                            <path
                              d="m2.5 6.5 2.2 2.2L9.5 3.5"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                          Ready to post
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Under the stream: who's live, and a pop with each new clip */}
              <div
                ref={portalInfoRef}
                className="absolute top-0 left-0 flex items-center gap-3 rounded-[14px] border border-border bg-bg px-3 sm:px-4"
              >
                <Image
                  src={streamers.find((x) => x.id === "kaicenat")!.avatar}
                  alt=""
                  width={40}
                  height={40}
                  className="size-9 rounded-full object-cover sm:size-10"
                />
                <span className="min-w-0 text-[15px] leading-tight font-semibold text-fg sm:text-[17px]">
                  Kai Cenat
                  <span className="mt-0.5 flex items-center gap-1.5 text-[12px] font-medium text-live sm:text-[13px]">
                    <span className="size-1.5 animate-live rounded-full bg-live" />
                    Live now
                  </span>
                </span>
                <span className="relative ml-auto flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[13px] font-semibold text-fg sm:text-[14px]">
                  <svg
                    viewBox="0 0 16 16"
                    className="size-3.5 text-sky"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle cx="4.5" cy="4.5" r="2" stroke="currentColor" strokeWidth="1.5" />
                    <circle cx="4.5" cy="11.5" r="2" stroke="currentColor" strokeWidth="1.5" />
                    <path
                      d="M6.3 5.6 14 12M6.3 10.4 14 4"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                  Clipping live
                  <span
                    ref={portalFlashRef}
                    className="portal-flash pointer-events-none absolute -top-3 right-2 rounded-full bg-success px-2 py-0.5 text-[11px] font-bold text-white"
                  >
                    +1 clip
                  </span>
                </span>
              </div>
            </div>

            <div
              ref={boxRef}
              className="absolute top-0 left-0 overflow-hidden bg-midnight opacity-0 will-change-transform"
            >
              <Image
                key={stream.poster}
                src={stream.poster}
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
                className="absolute inset-0 size-full object-cover object-[64%_50%] opacity-0 transition-opacity duration-700 data-[ready=true]:opacity-100 md:object-center"
              >
                {/* Phones get a 960×540 cut, desktop 1280×720 (24 fps, silent, ~2.5 and
                    ~3.3 MB in AV1). AV1 first, H.264 fallback. Both stream progressively
                    (faststart), so playback starts long before the file finishes. */}
                <source
                  media="(max-width: 767px)"
                  src={`${stream.base}.m.av1.mp4`}
                  type='video/mp4; codecs="av01.0.05M.10"'
                />
                <source
                  media="(max-width: 767px)"
                  src={`${stream.base}.m.h264.mp4`}
                  type="video/mp4"
                />
                <source src={`${stream.base}.av1.mp4`} type='video/mp4; codecs="av01.0.05M.10"' />
                <source src={`${stream.base}.h264.mp4`} type="video/mp4" />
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
                  data-poster={`/media/clips/n3on-${clip.id}.webp`}
                  className="size-full object-cover"
                >
                  {/* Phones get a 270×480 set: tiles render ~100px wide there. */}
                  <source
                    media="(max-width: 767px)"
                    src={`/media/clips/n3on-${clip.id}.m.av1.mp4`}
                    type='video/mp4; codecs="av01.0.04M.10"'
                  />
                  <source
                    media="(max-width: 767px)"
                    src={`/media/clips/n3on-${clip.id}.m.h264.mp4`}
                    type="video/mp4"
                  />
                  <source
                    src={`/media/clips/n3on-${clip.id}.av1.mp4`}
                    type='video/mp4; codecs="av01.0.05M.10"'
                  />
                  <source src={`/media/clips/n3on-${clip.id}.h264.mp4`} type="video/mp4" />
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
            className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center px-4 pt-20 text-center [@media(max-height:520px)]:pt-14"
          >
            <h1
              id="hero-title"
              className="text-[clamp(2.5rem,min(8.4vw,15svh),9.5rem)] leading-[0.9] font-semibold tracking-[-0.055em] text-fg max-md:text-[min(calc((100vw_-_2rem)/5.4),6rem)] [@media(max-height:520px)]:mt-3"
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

            {/* The switch sits here (client): no CTA in the hero, the header's button is the one. */}
            <div className="mt-8 inline-flex flex-col items-center [@media(max-height:520px)]:mt-5">
              <AudienceSwitch
                value={audience}
                onToggle={() =>
                  switchAudience(target.current === "clipper" ? "streamer" : "clipper")
                }
              />
              <div className="hero-rise mt-5 flex items-center gap-3 [animation-delay:1150ms] [@media(max-height:520px)]:hidden">
                <span aria-hidden="true" className="flex -space-x-2">
                  {PROOF_FACES.map((st) => (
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

          {/* The statement that appears as the rows part */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-30 px-6 text-center">
            <p
              ref={textRef}
              data-msg="a"
              className="story-msg invisible mx-auto grid place-items-center leading-[1.02] font-medium tracking-[-0.045em] text-balance text-fg opacity-0"
            >
              <span className="story-msg-a">
                <span data-side="clipper">Unlimited clips.</span>
                <span data-side="streamer">Your stream, clipped automatically.</span>
              </span>
              <span className="story-msg-b">
                <span data-side="clipper">While it&apos;s happening live.</span>
                <span data-side="streamer">Ready to post.</span>
              </span>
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
