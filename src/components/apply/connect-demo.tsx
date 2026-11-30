"use client";

import { useEffect, useRef, useState } from "react";
import { PlatformIcon, platforms } from "@/components/platform-icons";
import { CHANNEL_PREFIX, FOLLOWERS, VIEWERS, type StreamPlatform } from "@/lib/apply";

/*
 * SIMULATION (preview only): "Connect with Kick / Twitch / YouTube" reads a channel's size so
 * the streamer doesn't type it. Nothing is contacted; the numbers are made up from the
 * username. The real version needs each platform's API (Twitch and YouTube keys, Kick's
 * public API) and a sign-in per streamer, wired up server-side.
 */

type Live = Exclude<StreamPlatform, "other">;
const CONNECT: { id: Live; label: string }[] = [
  { id: "kick", label: "Kick" },
  { id: "twitch", label: "Twitch" },
  { id: "youtube", label: "YouTube" },
];

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export function ConnectDemo({
  onConnected,
  onManual,
}: {
  onConnected: (r: { platform: Live; channel: string; followers: string; viewers: string }) => void;
  onManual: () => void;
}) {
  const [phase, setPhase] = useState<"choose" | "auth" | "reading">("choose");
  const [p, setP] = useState<Live>("kick");
  const [name, setName] = useState("");
  const [done, setDone] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const color = platforms[p].color;
  const ink = p === "kick" ? "text-black" : "text-white";

  useEffect(() => {
    if (phase === "auth") window.setTimeout(() => inputRef.current?.focus(), 80);
    if (phase !== "reading") return;
    const ids = [700, 1300, 1900, 2500].map((t, i) => window.setTimeout(() => setDone(i + 1), t));
    const finish = window.setTimeout(() => {
      const h = hash(name.toLowerCase());
      onConnected({
        platform: p,
        channel: CHANNEL_PREFIX[p] + name,
        followers: FOLLOWERS[1 + (h % 3)],
        viewers: VIEWERS[h % 3],
      });
    }, 3000);
    return () => [...ids, finish].forEach(window.clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per reading phase
  }, [phase]);

  if (phase === "choose")
    return (
      <div>
        <p className="flex items-baseline gap-3">
          <span className="text-[15px] font-semibold text-royal">1→</span>
          <span className="text-[clamp(1.6rem,4.6vw,2.1rem)] leading-[1.08] font-medium tracking-[-0.035em] text-fg">
            Connect your channel.
          </span>
        </p>
        <p className="mt-2 pl-8 text-[15px] text-fg-muted">
          We read your followers and viewers for you. No forms.
        </p>
        <div className="mt-6 grid gap-2.5">
          {CONNECT.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setP(c.id);
                setPhase("auth");
              }}
              className="group flex h-16 items-center gap-4 rounded-[14px] border border-border bg-bg px-3 text-left transition-[border-color,scale] duration-200 hover:border-[color-mix(in_oklab,var(--color-blue)_45%,var(--border))] active:scale-[0.985]"
            >
              <span
                className="flex size-10 items-center justify-center rounded-[10px]"
                style={{ backgroundColor: platforms[c.id].color }}
              >
                <PlatformIcon
                  platform={c.id}
                  className={`size-5 ${c.id === "kick" ? "text-black" : "text-white"}`}
                />
              </span>
              <span className="flex-1 text-[17px] font-medium text-fg">Connect with {c.label}</span>
              <svg
                viewBox="0 0 16 16"
                className="size-4 text-fg-subtle transition-transform group-hover:translate-x-0.5"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M6 3l5 5-5 5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onManual}
          className="mt-5 pl-1 text-[15px] font-medium text-link hover:underline"
        >
          Stream somewhere else? Answer 3 quick questions →
        </button>
      </div>
    );

  if (phase === "auth")
    return (
      <div className="tf-fwd overflow-hidden rounded-[16px] border border-border bg-bg shadow-[0_30px_60px_-30px_rgb(1_8_43/0.45)]">
        <div className="flex items-center gap-3 px-5 py-4" style={{ backgroundColor: color }}>
          <PlatformIcon platform={p} className={`size-6 ${ink}`} />
          <span className={`text-[15px] font-semibold ${ink}`}>
            Sign in with {platforms[p].title}
          </span>
        </div>
        <form
          className="p-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim()) setPhase("reading");
          }}
        >
          <p className="text-[17px] font-medium text-fg">
            <span className="font-semibold">Clippable</span> wants to:
          </p>
          <ul className="mt-3 flex flex-col gap-2 text-[15px] text-fg-muted">
            <li>· See your channel name</li>
            <li>· See your follower count and stream stats</li>
          </ul>
          <label className="mt-5 block text-[13px] font-medium text-fg">
            Your {platforms[p].title} username
            <input
              ref={inputRef}
              value={name}
              onChange={(e) => setName(e.target.value.replace(/[^\w.-]/g, "").slice(0, 40))}
              placeholder="yourname"
              autoComplete="off"
              className="mt-1.5 h-11 w-full rounded-[10px] border border-border bg-bg px-3 text-[16px] text-fg outline-none focus:border-royal"
            />
          </label>
          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPhase("choose")}
              className="h-11 rounded-[10px] px-4 text-[15px] font-medium text-fg-muted hover:text-fg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className={`h-11 rounded-[10px] px-5 text-[15px] font-semibold transition-[opacity,scale] active:scale-[0.97] disabled:opacity-40 ${ink}`}
              style={{ backgroundColor: color }}
            >
              Authorize
            </button>
          </div>
          <p className="mt-4 text-center text-[12px] text-fg-subtle">
            Demo: nothing is sent to {platforms[p].title}.
          </p>
        </form>
      </div>
    );

  const rows = [
    `Connected to ${platforms[p].title}`,
    `Channel found: ${CHANNEL_PREFIX[p]}${name}`,
    "Followers counted",
    "Average viewers, last 30 streams",
  ];
  return (
    <div className="tf-fwd">
      <p className="text-[clamp(1.4rem,4vw,1.8rem)] font-medium tracking-[-0.03em] text-fg">
        Reading your channel…
      </p>
      <ul className="mt-6 flex flex-col gap-3">
        {rows.map((r, i) => (
          <li key={r} className="flex items-center gap-3 text-[16px]">
            <span
              className={`flex size-6 items-center justify-center rounded-full transition-colors duration-300 ${
                done > i ? "bg-royal text-white" : "border-2 border-border"
              }`}
            >
              {done > i ? (
                <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden="true">
                  <path
                    d="M3.5 8.5 6.5 11.5 12.5 4.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                done === i && <span className="size-2.5 animate-ping rounded-full bg-royal" />
              )}
            </span>
            <span className={done > i ? "text-fg" : "text-fg-subtle"}>{r}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
