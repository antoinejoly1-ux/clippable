"use client";

import Image from "next/image";
import { Button } from "@/components/button";
import { LazyVideo } from "@/components/lazy-video";
import { FlowGradient } from "@/components/live/flow-gradient";
import { PlatformIcon, platforms } from "@/components/platform-icons";
import { streamers, type Streamer } from "@/lib/streamers";

/*
 * Get discovered: once you're whitelisted, clippers find you in the app, right next to the
 * biggest names. Shown as that list: who's live, who's not, and you, third in line, the one
 * at full strength with your stream playing.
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

export function DiscoverSection() {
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
            <ListVariant />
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
