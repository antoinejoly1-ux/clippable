"use client";

import { useState } from "react";
import { site } from "@/lib/site";

/*
 * Streamer application. Two questions decide the route: bigger channels (100K+ followers or
 * 500+ average viewers) get a call with the team; everyone else joins the whitelist.
 * TODO(client): send submissions to the team (form backend, CRM or Discord webhook) and confirm
 * the size thresholds. Until then the confirmation offers a pre-filled email.
 */
const FOLLOWERS = ["Under 1K", "1K – 10K", "10K – 100K", "100K – 1M", "1M+"];
const VIEWERS = ["Under 50", "50 – 500", "500 – 5K", "5K+"];
const BIG_FOLLOWERS = new Set(["100K – 1M", "1M+"]);
const BIG_VIEWERS = new Set(["500 – 5K", "5K+"]);

type Result = { route: "call" | "whitelist"; email: string; body: string };

const field =
  "h-12 w-full rounded-[13px] border border-border bg-bg px-4 text-[16px] text-fg outline-none placeholder:text-fg-subtle focus:border-electric focus:ring-4 focus:ring-electric/15";
const label = "mb-1.5 block text-sm font-medium text-fg";

export function ApplyForm({ compact = false }: { compact?: boolean }) {
  const [platform, setPlatform] = useState<"kick" | "twitch">("kick");
  const [result, setResult] = useState<Result | null>(null);

  if (result) {
    const call = result.route === "call";
    const mail = `mailto:${site.email}?subject=${encodeURIComponent(
      call ? "Streamer call request" : "Streamer application",
    )}&body=${encodeURIComponent(result.body)}`;
    return (
      <div
        role="status"
        className={`${compact ? "mt-6" : "mt-10"} rounded-[var(--radius-card)] border border-border bg-bg-subtle p-8 text-center`}
      >
        <p className="text-2xl font-medium tracking-[-0.03em] text-fg">
          {call ? "Let's talk." : "You're on the list."}
        </p>
        <p className="mx-auto mt-3 max-w-[40ch] text-pretty text-fg-muted">
          {call
            ? `Your channel is the kind we work with directly. We'll email ${result.email} to set up a call with the team.`
            : `We'll review your channel and email ${result.email} when the bot starts clipping your streams.`}
        </p>
        <a
          href={mail}
          className="mt-6 inline-flex h-11 items-center rounded-[11px] bg-midnight px-5 text-[15px] font-medium text-white transition-[background-color,scale] hover:bg-royal active:scale-[0.97]"
        >
          {call ? "Email the team now" : "Send your details by email"}
        </a>
      </div>
    );
  }

  return (
    <form
      className={
        compact
          ? "mt-6 grid gap-4 sm:grid-cols-2"
          : "mt-10 grid gap-5 rounded-[var(--radius-card)] border border-border bg-bg-subtle p-6 sm:grid-cols-2 sm:p-8"
      }
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const get = (k: string) => String(f.get(k) ?? "").trim();
        const route =
          BIG_FOLLOWERS.has(get("followers")) || BIG_VIEWERS.has(get("viewers"))
            ? "call"
            : "whitelist";
        const body = [
          `Channel: ${get("channel")} (${platform})`,
          `Followers: ${get("followers")}`,
          `Average viewers: ${get("viewers")}`,
          `Email: ${get("email")}`,
          get("discord") && `Discord: ${get("discord")}`,
        ]
          .filter(Boolean)
          .join("\n");
        setResult({ route, email: get("email"), body });
      }}
    >
      <fieldset className="sm:col-span-2">
        <legend className={label}>Where do you stream?</legend>
        <div className="grid grid-cols-2 gap-2">
          {(["kick", "twitch"] as const).map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={platform === p}
              onClick={() => setPlatform(p)}
              className={`h-12 rounded-[13px] border text-[15px] font-medium transition-colors ${
                platform === p
                  ? "border-electric bg-electric/10 text-fg"
                  : "border-border bg-bg text-fg-muted hover:text-fg"
              }`}
            >
              {p === "kick" ? "Kick" : "Twitch"}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="sm:col-span-2">
        <label htmlFor="apply-channel" className={label}>
          Channel link
        </label>
        <input
          id="apply-channel"
          name="channel"
          required
          placeholder={platform === "kick" ? "kick.com/yourname" : "twitch.tv/yourname"}
          className={field}
        />
      </div>
      <div>
        <label htmlFor="apply-followers" className={label}>
          Followers
        </label>
        <select id="apply-followers" name="followers" required defaultValue="" className={field}>
          <option value="" disabled>
            Choose
          </option>
          {FOLLOWERS.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="apply-viewers" className={label}>
          Average viewers
        </label>
        <select id="apply-viewers" name="viewers" required defaultValue="" className={field}>
          <option value="" disabled>
            Choose
          </option>
          {VIEWERS.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="apply-email" className={label}>
          Email
        </label>
        <input
          id="apply-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className={field}
        />
      </div>
      <div>
        <label htmlFor="apply-discord" className={label}>
          Discord <span className="font-normal text-fg-muted">(optional)</span>
        </label>
        <input id="apply-discord" name="discord" placeholder="username" className={field} />
      </div>
      <button
        type="submit"
        className="h-[3.25rem] rounded-[13px] bg-[linear-gradient(180deg,#3f80ff_0%,#1f55e0_55%,var(--color-royal)_100%)] text-[17px] font-medium text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_12px_28px_-12px_rgb(0_97_255/0.75)] transition-[filter,scale] select-none hover:brightness-110 active:scale-[0.98] sm:col-span-2"
      >
        Apply now
      </button>
    </form>
  );
}
