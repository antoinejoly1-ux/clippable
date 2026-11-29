"use client";

import Image from "next/image";
import { Button } from "@/components/button";
import { site } from "@/lib/site";
import { useEffect, useRef, useState } from "react";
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
  text: [0.8, 0.92],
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
    tail: string;
    sub: React.ReactNode;
    cta: string;
    proof: [string, string];
  }
> = {
  clipper: {
    title: "Clips in real time.",
    lead: "Clips",
    tail: "in real time",
    sub: (
      <>
        Clippable turns Twitch and Kick streams into{" "}
        <strong className="font-semibold text-fg">unlimited</strong>, ready-to-post clips in real
        time. No limits, no credits, no restrictions. Post and earn on every 1,000 views.
      </>
    ),
    cta: "Start clipping now",
    proof: ["100+ streamer campaigns", "on Kick and Twitch"],
  },
  streamer: {
    title: "Clipped for virality.",
    lead: "Clipped for",
    tail: "virality",
    sub: "Go live. We clip it. Clippers post it everywhere.",
    cta: "Apply as a streamer",
    proof: ["N3on and 100+ streamers", "already getting clipped"],
  },
};

/** Clipper / streamer switch: a sliding thumb inside a pill track. */
function AudienceSwitch({ value, onChange }: { value: Audience; onChange: (a: Audience) => void }) {
  const options: { id: Audience; label: string }[] = [
    { id: "clipper", label: "Clipper" },
    { id: "streamer", label: "Streamer" },
  ];
  return (
    <div
      role="radiogroup"
      aria-label="Show Clippable for"
      className="audience-switch hero-rise pointer-events-auto relative grid grid-cols-2 rounded-[14px] border border-white/80 bg-white/55 p-1 shadow-[0_10px_30px_-18px_rgb(1_8_43/0.4)] backdrop-blur-md [animation-delay:60ms]"
      onKeyDown={(e) => {
        if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
          e.preventDefault();
          const next = value === "clipper" ? "streamer" : "clipper";
          onChange(next);
          (e.currentTarget.querySelector(`[data-id="${next}"]`) as HTMLElement | null)?.focus();
        }
      }}
    >
      {/* The thumb slides under the chosen option. */}
      <span
        aria-hidden="true"
        className="switch-thumb absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-[10px] bg-midnight shadow-[0_6px_16px_-6px_rgb(1_8_43/0.6)]"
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
            onClick={() => onChange(o.id)}
            className={`relative z-[1] h-11 rounded-[10px] px-5 text-[15px] font-medium whitespace-nowrap transition-[color,scale] duration-300 select-none [-webkit-tap-highlight-color:transparent] active:scale-[0.96] sm:px-6 ${"switch-label"}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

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
  const [swapped, setSwapped] = useState(false);

  // The inline script in layout.tsx sets the theme before first paint and CSS shows the
  // right copy, so React only needs to catch its state up (no visual change).
  useEffect(() => {
    seen.current.add(
      document.documentElement.dataset.audience === "streamer" ? "streamer" : "clipper",
    );
    if (document.documentElement.dataset.audience === "streamer") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with pre-paint theme
      setAudience("streamer");
    }
  }, []);
  useEffect(() => {
    document.documentElement.dataset.audience = audience;
  }, [audience]);

  const switchAudience = (next: Audience) => {
    if (next === audience) return;
    try {
      localStorage.setItem("audience", next);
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
        held
          .querySelectorAll(
            ".hero-reveal, .hero-cover, .hero-cover-dot, .hero-dot, .hero-letter, .hero-slot",
          )
          .forEach((el) =>
            el.getAnimations().forEach((an) => {
              an.cancel();
              heldAnims.current.push(an);
            }),
          );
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
      wrap
        .querySelectorAll(
          ".hero-reveal, .hero-cover, .hero-cover-dot, .hero-dot, .hero-letter, .hero-slot",
        )
        .forEach((el) => el.getAnimations().forEach((a) => anims.add(a)));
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
    if (!doc.startViewTransition || still) {
      apply();
      replay();
    } else {
      // The new side sweeps in from the switch's direction: right for Streamer, left for Clipper.
      root.dataset.wipe = toRight ? "right" : "left";
      const vt = doc.startViewTransition(apply);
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
      const prev = copy.style.transform;
      copy.style.transform = "none";
      const s = stage.getBoundingClientRect();
      const r = slot.getBoundingClientRect();
      copy.style.transform = prev;
      slotRect = {
        x: r.left - s.left,
        y: r.top - s.top,
        w: r.width,
        h: r.height,
        r: parseFloat(getComputedStyle(slot).borderTopLeftRadius) || 12,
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

    let override: number | null = null; // set while the story plays itself
    const progress = () => {
      if (override !== null) return override;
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
     * Autoplay. One scroll from the hero plays the whole story (the player opens, cuts into
     * clips, they post, the rows part) and stops on the statement, "Unlimited clips." The
     * next scroll swaps it to "While it's happening live.", and the one after that carries on
     * down the page. Scrolling up anywhere in the story plays it back to the hero.
     * It still drives the page's scroll position (with Lenis), so render() stays the source
     * of every frame; only the input is taken over while inside the story.
     */
    type Glide = { scrollTo: (y: number, o: object) => void; scroll: number };
    const glide = () => (window as unknown as { __lenis?: Glide }).__lenis;
    const END = T.text[1]; // the statement, fully in
    const EPS = 0.004;
    let auto = false; // a story glide is running
    let cooldown = 0; // ignore input until this time (trackpad momentum after a step)
    let msg: "a" | "b" = "a";
    const setMsg = (m: "a" | "b") => {
      msg = m;
      if (textRef.current) textRef.current.dataset.msg = m;
    };
    /*
     * Plays the story on a clock, not by scrolling: the page holds still and every frame is
     * drawn from a timed progress value (transforms only, so phones stay smooth and can't be
     * thrown off by a fast swipe). At the end the page settles on the matching scroll
     * position in one step, which looks identical.
     */
    let playRaf = 0;
    const html = document.documentElement;
    const playTo = (k: number, onDone?: () => void) => {
      const l = glide();
      if (!l) return false;
      const from = progress();
      const distance = section.offsetHeight - H;
      auto = true;
      html.style.overflow = "hidden"; // no native scrolling (or iOS momentum) while it plays
      const ms = Math.max(700, Math.abs(k - from) * 4000); // about 3.7s for the whole story
      const t0 = performance.now();
      const ease = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2;
      const step = (now: number) => {
        const x = Math.min(1, (now - t0) / ms);
        override = from + (k - from) * ease(x);
        render(override);
        lastP = override;
        if (x < 1) {
          playRaf = requestAnimationFrame(step);
          return;
        }
        l.scrollTo(section.offsetTop + k * distance, { immediate: true, force: true });
        html.style.overflow = "";
        override = null;
        auto = false;
        cooldown = performance.now() + 450;
        onDone?.();
      };
      cancelAnimationFrame(playRaf);
      playRaf = requestAnimationFrame(step);
      return true;
    };

    /** Returns true when the input was used by the story (so the page must not scroll). */
    /*
     * After the story lands: "Unlimited clips." reads for a beat, swaps to "While it's
     * happening live.", then the page glides on to the next section by itself.
     */
    let chain: number[] = [];
    let gliding = false;
    const stopChain = () => {
      chain.forEach((t) => window.clearTimeout(t));
      chain = [];
    };
    const finish = () => {
      stopChain();
      chain.push(
        window.setTimeout(() => setMsg("b"), 750),
        window.setTimeout(() => {
          chain = [];
          const l = glide();
          if (!l) return;
          // On to the first section after the story, its top just under the header, eased in
          // and out. Input is held for exactly the glide's length (a timer, not a callback, so
          // it always lets go), so leftover trackpad momentum can't cut into it.
          const GLIDE_S = 1.3;
          gliding = true;
          window.setTimeout(() => (gliding = false), GLIDE_S * 1000 + 80);
          l.scrollTo(section.offsetTop + section.offsetHeight - headerH + 1, {
            duration: GLIDE_S,
            easing: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2),
            force: true,
          });
        }, 1900),
      );
    };
    /** Returns true when the input was used by the story (so the page must not scroll). */
    const intent = (dir: 1 | -1) => {
      if (reduced || !inView) return false;
      if (html.dataset.audience === "streamer") return false; // the streamer hero doesn't play
      const now = performance.now();
      const p = progress();
      if (gliding) return true;
      if (chain.length) {
        if (dir < 0) {
          stopChain();
          setMsg("a");
          return playTo(0);
        }
        return true; // it's moving on by itself
      }
      if (auto || now < cooldown) return p < END + EPS || auto;
      if (p > END + EPS) return false; // below the story: the page scrolls normally
      if (dir > 0) {
        if (p < END - EPS) return playTo(END, finish);
        if (msg === "a") {
          finish();
          return true;
        }
        return false;
      }
      if (p > EPS) {
        setMsg("a");
        return playTo(0);
      }
      return false;
    };

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 2 || e.ctrlKey) return;
      if (intent(e.deltaY > 0 ? 1 : -1)) {
        e.preventDefault();
        e.stopImmediatePropagation(); // keep Lenis from scrolling too
      }
    };
    let touchY: number | null = null;
    let touchUsed = false;
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0].clientY;
      touchUsed = false;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (touchY === null) return;
      const dy = touchY - e.touches[0].clientY;
      if (touchUsed) {
        if (e.cancelable) e.preventDefault();
        return;
      }
      if (Math.abs(dy) < 8) return;
      if (intent(dy > 0 ? 1 : -1)) {
        touchUsed = true;
        if (e.cancelable) e.preventDefault();
      }
    };
    const onTouchEnd = () => {
      touchY = null;
    };
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      const down = ["ArrowDown", "PageDown", " "].includes(e.key) && !e.shiftKey;
      const up = ["ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey);
      if (!down && !up) return;
      if (intent(down ? 1 : -1)) e.preventDefault();
    };
    // Back at the hero (any route: a link, the browser), the statement starts over.
    const onScrollReset = () => {
      if (!auto && progress() < END - 0.05 && msg !== "a") setMsg("a");
    };
    window.addEventListener("wheel", onWheel, { passive: false, capture: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScrollReset, { passive: true });
    setMsg("a");
    document.fonts?.ready.then(() => {
      if (disposed) return;
      measure();
      schedule();
    });

    return () => {
      disposed = true;
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("wheel", onWheel, { capture: true });
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScrollReset);
      reducedQuery.removeEventListener("change", onReducedChange);
      heroVideo.removeEventListener("playing", showVideo);
      io.disconnect();
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
      if (introRaf) cancelAnimationFrame(introRaf);
      postTimers.forEach((t) => window.clearTimeout(t));
      cancelAnimationFrame(playRaf);
      stopChain();
      html.style.overflow = "";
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
                src="/media/hero-n3on-poster.webp"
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
                {/* Phones get a 640×360 cut; desktop 960×540. AV1 first, H.264 fallback.
                    Both stream progressively (faststart), so playback starts long before the
                    file finishes downloading. */}
                <source
                  media="(max-width: 767px)"
                  src="/media/hero-n3on2.m.av1.mp4"
                  type='video/mp4; codecs="av01.0.05M.10"'
                />
                <source
                  media="(max-width: 767px)"
                  src="/media/hero-n3on2.m.h264.mp4"
                  type="video/mp4"
                />
                <source src="/media/hero-n3on2.av1.mp4" type='video/mp4; codecs="av01.0.08M.10"' />
                <source src="/media/hero-n3on2.h264.mp4" type="video/mp4" />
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
            <AudienceSwitch value={audience} onChange={switchAudience} />
            <h1
              id="hero-title"
              className="mt-7 text-[clamp(2.5rem,min(8.4vw,15svh),9.5rem)] leading-[0.9] font-semibold tracking-[-0.055em] text-fg max-md:text-[min(15vw,4.5rem)] [@media(max-height:520px)]:mt-3"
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
                  <span
                    ref={slotRef}
                    aria-hidden="true"
                    className="hero-slot inline-block h-[0.8em] shrink-0 overflow-hidden rounded-[0.12em] bg-midnight"
                  />
                  <span className="inline-flex items-baseline">
                    {SIDES.map((k) => (
                      <span key={k} data-side={k} className="contents">
                        <Letters text={HERO[k].tail} delay={420} />
                      </span>
                    ))}
                    <span aria-hidden="true" className="hero-dot inline-block">
                      .
                    </span>
                  </span>
                </span>
                <span aria-hidden="true" className="hero-cover">
                  <span className="hero-cover-dot" />
                </span>
              </span>
            </h1>

            {SIDES.map((k) => (
              <p
                key={k}
                data-side={k}
                className={`${swapped ? "swap-in" : "hero-rise [animation-delay:950ms]"} mt-6 max-w-[50ch] text-[clamp(1rem,1.3vw,1.2rem)] leading-snug text-pretty text-fg-muted [@media(max-height:520px)]:hidden`}
              >
                {HERO[k].sub}
              </p>
            ))}

            {/* The CTA spans the proof row below it, so the two read as one block. */}
            <div className="mt-8 inline-flex flex-col items-stretch [@media(max-height:520px)]:mt-5">
              <Button
                href={audience === "streamer" ? "#apply" : site.signupUrl}
                size="xl"
                className="hero-rise pointer-events-auto [animation-delay:1050ms]"
              >
                {SIDES.map((k) => (
                  <span key={k} data-side={k} className={swapped ? "swap-in" : ""}>
                    {HERO[k].cta}
                  </span>
                ))}
              </Button>

              <div className="hero-rise mt-5 flex items-center gap-3 [animation-delay:1150ms] [@media(max-height:520px)]:hidden">
                <span aria-hidden="true" className="flex -space-x-2">
                  {streamers.slice(0, 5).map((st) => (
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
