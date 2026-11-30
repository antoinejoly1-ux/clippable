"use client";

import Image from "next/image";
import { useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/button";
import { DiscoverBento } from "@/components/streamer-side/discover-bento";
import { DiscoverSection as LiveDiscoverSection } from "@/components/streamer-side/discover-section";
import { LazyVideo } from "@/components/lazy-video";
import { FlowGradient } from "@/components/live/flow-gradient";
import { PlatformIcon, platforms } from "@/components/platform-icons";
import { makeTimeline, reducedMotion, useWhileVisible } from "@/components/steps/step-visuals";
import { streamers, type Streamer } from "@/lib/streamers";

/*
 * "Get discovered", in several takes (preview only, ?discover=…). Each shows the same idea:
 * once you're whitelisted, clippers find you in the app, right next to the biggest names.
 */

const byId = (id: string) => streamers.find((s) => s.id === id)!;
const vid = (base: string) => [
  { src: `${base}.av1.mp4`, type: 'video/mp4; codecs="av01.0.05M.10"' },
  { src: `${base}.h264.mp4`, type: "video/mp4" },
];

/** Who's live right now, with what's on their stream. */
const LIVE: Record<string, { video: string; poster: string; viewers: string }> = {
  n3on: { video: "/media/clips/n3on-1", poster: "/media/clips/n3on-1.webp", viewers: "48.2K" },
  kaicenat: { video: "/media/cta-kai", poster: "/media/cta-kai-poster.webp", viewers: "61.9K" },
  lacy: { video: "/media/signup/lacy", poster: "/media/signup/lacy.webp", viewers: "22.4K" },
  plaqueboymax: { video: "/media/signup/pbm", poster: "/media/signup/pbm.webp", viewers: "17.8K" },
};
/** "You", streaming: a stand-in stream for the visitor's own slot. */
const YOU_STREAM = { video: "/media/clips/n3on-6", poster: "/media/clips/n3on-6.webp" };

const VARIANTS = ["bento", "list", "portal", "search", "orbit", "lineup", "wall"] as const;
type Variant = (typeof VARIANTS)[number];
const noSubscribe = () => () => {};

function PlatformBadge({ s, size = "md" }: { s: Streamer; size?: "sm" | "md" }) {
  if (!s.platform) return null;
  return (
    <span
      className={`flex shrink-0 items-center justify-center ${size === "sm" ? "size-4 rounded-[4px]" : "size-5 rounded-[5px]"}`}
      style={{ backgroundColor: platforms[s.platform].color }}
    >
      <PlatformIcon
        platform={s.platform}
        className={`${size === "sm" ? "size-2.5" : "size-3.5"} ${s.platform === "kick" ? "text-black" : "text-white"}`}
      />
    </span>
  );
}

function Avatar({ s, size }: { s: Streamer; size: number }) {
  return (
    <Image
      src={s.avatar}
      alt=""
      width={size}
      height={size}
      className="shrink-0 rounded-full object-cover"
      style={{ width: size, height: size }}
    />
  );
}

/** The visitor's own avatar: an empty face with a plus, in brand blue. */
function YouAvatar({ size }: { size: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--color-blue)_16%,white)] font-medium text-royal"
      style={{ width: size, height: size, fontSize: size * 0.45 }}
    >
      +
    </span>
  );
}

function LiveTag({ viewers, tone }: { viewers?: string; tone?: "dark" }) {
  return (
    <span
      className={`flex items-center gap-1.5 text-[12px] font-medium tabular-nums ${tone === "dark" ? "text-white/60" : "text-fg-muted"}`}
    >
      <span className="flex items-center gap-1 rounded-[4px] bg-live px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.08em] text-white uppercase">
        <span className="size-1 animate-live rounded-full bg-white" />
        Live
      </span>
      {viewers && <span>{viewers} watching</span>}
    </span>
  );
}

/* ─────────────────────────── 1 · List: you, third in line ─────────────────────────── */

const LIST = ["n3on", "kaicenat", "lacy", "ishowspeed", "plaqueboymax"].map(byId);

function ListRow({ s }: { s: Streamer }) {
  const live = LIVE[s.id];
  return (
    <li className="flex items-center gap-3 rounded-[12px] border border-white/12 bg-[rgb(1_8_43/0.42)] p-2.5 pr-2.5 backdrop-blur-md sm:gap-4 sm:p-3">
      <Avatar s={s} size={40} />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em] text-white/85">
          <span className="truncate">{s.name}</span>
          <PlatformBadge s={s} size="sm" />
        </p>
        <div className="mt-1">
          {live ? (
            <LiveTag viewers={live.viewers} tone="dark" />
          ) : (
            <span className="text-[12px] text-white/55">Offline · clips from last stream</span>
          )}
        </div>
      </div>
      <div className="relative aspect-video w-[4.5rem] shrink-0 overflow-hidden rounded-[6px] bg-midnight sm:w-24">
        {live ? (
          <LazyVideo
            poster={live.poster}
            sources={vid(live.video)}
            className="absolute inset-0 size-full object-cover"
          />
        ) : (
          <Image
            src={s.photo}
            alt=""
            fill
            sizes="96px"
            className="object-cover opacity-70 grayscale"
          />
        )}
      </div>
    </li>
  );
}

function ListVariant() {
  return (
    <ul className="mx-auto flex w-full max-w-[34rem] flex-col gap-2.5 px-4">
      <ListRow s={LIST[0]} />
      <ListRow s={LIST[1]} />
      {/* You: third in line, bigger, the only one at full strength */}
      <li className="disc-you relative z-[1] -mx-2 flex items-center gap-4 rounded-[14px] bg-white p-3 shadow-[0_0_0_2px_var(--color-blue),0_24px_48px_-18px_rgb(1_8_43/0.7)] sm:-mx-5 sm:gap-5 sm:p-4">
        <YouAvatar size={52} />
        <div className="min-w-0 flex-1">
          <p className="text-[18px] font-semibold tracking-[-0.02em] text-midnight sm:text-[20px]">
            You
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
            <LiveTag />
            <span className="text-[12px] font-medium text-royal">Whitelisted ✓</span>
          </div>
        </div>
        <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-[8px] bg-midnight sm:w-40">
          <LazyVideo
            poster={YOU_STREAM.poster}
            sources={vid(YOU_STREAM.video)}
            className="absolute inset-0 size-full object-cover"
          />
        </div>
      </li>
      <ListRow s={LIST[2]} />
      <ListRow s={LIST[3]} />
    </ul>
  );
}

/* ─────────────────────── 2 · App portal: your campaign, just listed ─────────────────────── */

const PORTAL = ["n3on", "kaicenat", "ishowspeed", "lacy", "plaqueboymax", "rakai", "ddg"].map(byId);

function PortalCard({ s }: { s: Streamer }) {
  const live = LIVE[s.id];
  return (
    <li className="overflow-hidden rounded-[10px] border border-border bg-bg">
      <div className="relative aspect-[4/5] bg-midnight">
        <Image
          src={s.photo2 ?? s.photo}
          alt=""
          fill
          sizes="(min-width: 768px) 160px, 40vw"
          className="object-cover"
        />
        {live && (
          <span className="absolute top-2 left-2">
            <LiveTag />
          </span>
        )}
      </div>
      <div className="flex items-center gap-2 p-2.5">
        <Avatar s={s} size={22} />
        <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-fg">{s.name}</span>
        <PlatformBadge s={s} size="sm" />
      </div>
    </li>
  );
}

function PortalVariant() {
  return (
    <div className="mx-auto w-full max-w-[60rem] px-3 sm:px-6">
      <div className="ui-light ui-window overflow-hidden rounded-[14px] border border-border bg-bg-subtle shadow-[0_40px_80px_-40px_rgb(1_8_43/0.7)]">
        <div className="flex items-center gap-3 border-b border-border bg-bg px-4 py-3">
          <span className="text-[15px] font-semibold tracking-[-0.01em] text-fg">Campaigns</span>
          <span className="hidden gap-1.5 text-[12px] font-medium sm:flex">
            <span className="rounded-[6px] bg-midnight px-2 py-1 text-white">All</span>
            <span className="rounded-[6px] border border-border px-2 py-1 text-fg-muted">
              Live now
            </span>
            <span className="rounded-[6px] border border-border px-2 py-1 text-fg-muted">New</span>
          </span>
          <span className="ml-auto flex h-8 w-40 items-center gap-2 rounded-[6px] border border-border bg-bg-subtle px-2.5 text-[12px] text-fg-subtle sm:w-56">
            <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden="true">
              <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            Search streamers
          </span>
        </div>
        <ul className="grid grid-cols-2 gap-2.5 p-3 sm:grid-cols-4 sm:gap-3 sm:p-4">
          <PortalCard s={PORTAL[0]} />
          {/* You: the newest campaign on the board */}
          <li className="disc-land relative overflow-hidden rounded-[10px] bg-bg shadow-[0_0_0_2px_var(--color-blue),0_20px_40px_-16px_rgb(32_79_206/0.7)]">
            <div className="relative aspect-[4/5] bg-midnight">
              <LazyVideo
                poster={YOU_STREAM.poster}
                sources={vid(YOU_STREAM.video)}
                className="absolute inset-0 size-full object-cover"
              />
              <span className="absolute top-2 left-2 rounded-[4px] bg-blue px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.08em] text-white uppercase">
                New
              </span>
            </div>
            <div className="flex items-center gap-2 p-2.5">
              <YouAvatar size={22} />
              <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-fg">You</span>
              <span className="text-[11px] font-medium text-royal">Just listed</span>
            </div>
          </li>
          {PORTAL.slice(1).map((s, i) => (
            <div key={s.id} className={i > 1 ? "max-sm:hidden" : ""}>
              <PortalCard s={s} />
            </div>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ─────────────────────────── 3 · Search: a clipper looks you up ─────────────────────────── */

const QUERIES: { q: string; hits: (Streamer | "you")[] }[] = [
  { q: "n3on", hits: [byId("n3on")] },
  { q: "kai", hits: [byId("kaicenat")] },
  { q: "new streamers", hits: ["you", byId("rakai"), byId("cuffem")] },
];

function SearchVariant() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [qi, setQi] = useState(2);
  const [typed, setTyped] = useState(QUERIES[2].q.length);

  useWhileVisible(rootRef, () => {
    if (reducedMotion()) return () => {};
    const tl = makeTimeline();
    const run = (i: number) => {
      setQi(i);
      setTyped(0);
      const q = QUERIES[i].q;
      for (let c = 1; c <= q.length; c++) tl.at(250 + c * 85, () => setTyped(c));
      tl.at(250 + q.length * 85 + (i === 2 ? 3600 : 1700), () => run((i + 1) % QUERIES.length));
    };
    run(0);
    return () => tl.clear();
  });

  const { q } = QUERIES[qi];
  // While a new query is typed, the last results stay up (as in a real search box).
  const hits = QUERIES[typed >= q.length ? qi : (qi + QUERIES.length - 1) % QUERIES.length].hits;
  return (
    <div ref={rootRef} className="mx-auto w-full max-w-[32rem] px-4">
      <div className="ui-light ui-window overflow-hidden rounded-[14px] border border-border bg-bg shadow-[0_40px_80px_-40px_rgb(1_8_43/0.7)]">
        <div className="flex h-14 items-center gap-3 border-b border-border px-4">
          <svg viewBox="0 0 16 16" className="size-4 text-fg-subtle" fill="none" aria-hidden="true">
            <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <span className="text-[16px] text-fg">
            {q.slice(0, typed)}
            <span className="disc-caret">|</span>
          </span>
          <span className="ml-auto text-[11px] text-fg-subtle">Clippable · Streamers</span>
        </div>
        <ul className="flex min-h-[13.5rem] flex-col gap-1 p-2">
          {hits.map((h, i) =>
            h === "you" ? (
              <li
                key="you"
                className="disc-hit flex items-center gap-3 rounded-[10px] bg-[color-mix(in_oklab,var(--color-blue)_9%,white)] p-3 shadow-[inset_0_0_0_1.5px_var(--color-blue)]"
              >
                <YouAvatar size={44} />
                <div className="min-w-0 flex-1">
                  <p className="text-[16px] font-semibold text-midnight">You</p>
                  <p className="text-[12px] text-fg-muted">Whitelisted · ready to clip</p>
                </div>
                <span className="rounded-[8px] bg-royal px-3 py-1.5 text-[12px] font-semibold text-white">
                  Clip
                </span>
              </li>
            ) : (
              <li
                key={h.id}
                className="disc-hit flex items-center gap-3 rounded-[10px] p-3"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <Avatar s={h} size={44} />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 text-[16px] font-semibold text-fg">
                    {h.name} <PlatformBadge s={h} size="sm" />
                  </p>
                  <div className="mt-0.5">
                    {LIVE[h.id] ? (
                      <LiveTag viewers={LIVE[h.id].viewers} />
                    ) : (
                      <span className="text-[12px] text-fg-muted">Whitelisted</span>
                    )}
                  </div>
                </div>
                <span className="rounded-[8px] border border-border px-3 py-1.5 text-[12px] font-semibold text-fg">
                  Clip
                </span>
              </li>
            ),
          )}
        </ul>
      </div>
    </div>
  );
}

/* ─────────────────────── 4 · Orbit: you, with the big names around you ─────────────────────── */

const INNER = ["n3on", "kaicenat", "lacy", "ishowspeed", "plaqueboymax"].map(byId);
const OUTER = [
  "rakai",
  "ddg",
  "clavicular",
  "bendadonnn",
  "cuffem",
  "blueface",
  "stableronaldo",
].map(byId);

function Ring({ list, r, dur, size }: { list: Streamer[]; r: string; dur: number; size: number }) {
  return (
    <div
      className="disc-ring absolute top-1/2 left-1/2 rounded-full border border-white/25"
      style={{ width: `calc(${r} * 2)`, height: `calc(${r} * 2)`, animationDuration: `${dur}s` }}
    >
      {list.map((s, i) => (
        <span
          key={s.id}
          className="absolute top-1/2 left-1/2"
          style={{
            transform: `rotate(${(360 / list.length) * i}deg) translateY(calc(-1 * ${r})) rotate(${-(360 / list.length) * i}deg)`,
          }}
        >
          <span
            className="disc-upright relative block -translate-x-1/2 -translate-y-1/2"
            style={{ animationDuration: `${dur}s` }}
          >
            <span className="block rounded-full ring-2 ring-white">
              <Avatar s={s} size={size} />
            </span>
            {LIVE[s.id] && (
              <span className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full bg-live ring-2 ring-white" />
            )}
          </span>
        </span>
      ))}
    </div>
  );
}

function OrbitVariant() {
  return (
    <div className="relative mx-auto aspect-square w-[min(34rem,94vw)] [--r1:min(9.5rem,26vw)] [--r2:min(15rem,42vw)]">
      <Ring list={OUTER} r="var(--r2)" dur={90} size={44} />
      <Ring list={INNER} r="var(--r1)" dur={60} size={54} />
      <div className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
        <span className="disc-you rounded-full bg-white p-1.5 shadow-[0_0_0_3px_var(--color-blue),0_20px_44px_-14px_rgb(1_8_43/0.75)] max-sm:scale-[0.72]">
          <YouAvatar size={84} />
        </span>
        <span className="mt-3 rounded-[8px] bg-white px-3 py-1 text-[15px] font-semibold text-midnight shadow-[0_8px_20px_-12px_rgb(1_8_43/0.6)] max-sm:-mt-2">
          You
        </span>
      </div>
    </div>
  );
}

/* ─────────────────────────── 5 · Lineup: you, on the bill ─────────────────────────── */

const BILL: (string | "YOU")[][] = [
  ["N3on", "Kai Cenat", "IShowSpeed"],
  ["Lacy", "YOU", "PlaqueBoyMax", "Rakai"],
  ["DDG", "Clavicular", "BenDaDonnn", "Cuffem", "Blueface"],
];

function LineupVariant() {
  return (
    <div className="mx-auto max-w-[62rem] px-4 text-center text-white">
      <p className="font-mono text-[11px] tracking-[0.24em] text-white/70 uppercase">
        Now clipping · whitelisted on Clippable
      </p>
      {BILL.map((row, i) => (
        <p
          key={i}
          className={`mt-4 flex flex-wrap items-center justify-center gap-x-[0.55em] gap-y-[0.25em] leading-none font-semibold tracking-[-0.04em] ${
            [
              "text-[clamp(2rem,6vw,4.75rem)]",
              "text-[clamp(1.5rem,4vw,3.25rem)]",
              "text-[clamp(1.1rem,2.6vw,2.1rem)] text-white/80",
            ][i]
          }`}
        >
          {row.map((n) => (
            <span key={n}>
              {n === "YOU" ? (
                <span className="disc-you rounded-[0.22em] bg-white px-[0.3em] py-[0.08em] text-royal shadow-[0_0_0_3px_var(--color-blue)]">
                  You<span className="disc-caret font-normal">|</span>
                </span>
              ) : (
                n
              )}
            </span>
          ))}
        </p>
      ))}
    </div>
  );
}

/* ─────────────────────────── 6 · Wall: the moving rows (previous take) ─────────────────────────── */

const ROWS = [
  streamers,
  [...streamers.slice(5), ...streamers.slice(0, 5)].reverse(),
  [...streamers.slice(9), ...streamers.slice(0, 9)],
];

function WallVariant() {
  return (
    <div className="discover-wall relative flex flex-col gap-4">
      {ROWS.map((row, i) => (
        <div key={i} className="discover-row overflow-hidden">
          <ul className={`discover-track flex w-max gap-4 discover-track-${i}`}>
            {[...row, ...row].map((s, k) => (
              <li
                key={`${s.id}-${k}`}
                className="flex h-14 shrink-0 items-center gap-3 rounded-[12px] border border-white/70 bg-white/90 pr-5 pl-2 shadow-[0_10px_24px_-16px_rgb(1_8_43/0.6)] backdrop-blur"
              >
                <Avatar s={s} size={40} />
                <span className="text-[16px] font-semibold tracking-[-0.01em] whitespace-nowrap text-midnight">
                  {s.name}
                </span>
                <PlatformBadge s={s} />
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-center">
        <div className="discover-you flex h-16 items-center gap-3 rounded-[14px] bg-white pr-6 pl-2.5 shadow-[0_0_0_2px_var(--color-blue),0_18px_40px_-14px_rgb(1_8_43/0.7)]">
          <YouAvatar size={44} />
          <span className="text-[17px] font-semibold tracking-[-0.01em] whitespace-nowrap text-midnight">
            You<span className="discover-caret">|</span>
          </span>
        </div>
      </div>
    </div>
  );
}

const VIEWS: Record<Variant, () => React.ReactNode> = {
  bento: DiscoverBento,
  list: ListVariant,
  portal: PortalVariant,
  search: SearchVariant,
  orbit: OrbitVariant,
  lineup: LineupVariant,
  wall: WallVariant,
};

export function DiscoverSection() {
  const picked = useSyncExternalStore(
    noSubscribe,
    () => document.documentElement.dataset.discover ?? "bento",
    () => "bento",
  );
  const variant: Variant = (VARIANTS as readonly string[]).includes(picked)
    ? (picked as Variant)
    : "bento";
  // The bento is what the live site shows: render it exactly as there (no gradient panel).
  if (variant === "bento") return <LiveDiscoverSection />;
  const View = VIEWS[variant];
  return (
    <section
      id="discovered"
      aria-labelledby="discovered-title"
      className="scroll-mt-16 bg-bg pb-24 sm:pb-32"
    >
      <div className="mx-auto max-w-6xl px-5 text-center sm:px-10">
        <h2
          id="discovered-title"
          className="mx-auto text-[clamp(2.9rem,5.5vw,4.5rem)] leading-[0.98] font-medium tracking-[-0.045em] text-balance text-fg"
        >
          <span className="block text-fg-muted">Let clippers find you.</span>
          Get discovered.
        </h2>
        <p className="mx-auto mt-5 max-w-[34rem] text-lg text-pretty text-fg-muted">
          Get whitelisted and clippers find you in the app, right next to the biggest names.
        </p>
      </div>

      <div className="mx-auto mt-12 max-w-[1360px] px-3 sm:mt-16 sm:px-6">
        <div className="relative isolate overflow-hidden rounded-[var(--radius-card)] border border-border bg-bg-subtle py-12 sm:py-16">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <div className="steps-sky absolute inset-0" />
            <FlowGradient className="absolute inset-0 size-full" />
            <div className="grain absolute inset-0" />
            <div className="night-lift" />
          </div>
          <p className="sr-only">
            Whitelisted streamers include {streamers.map((s) => s.name).join(", ")}.
          </p>
          <div aria-hidden="true">
            <View />
          </div>
          <div className="relative mt-10 flex justify-center sm:mt-12">
            <Button href="#apply" variant="inverse">
              Get listed
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
