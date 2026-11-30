"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  APPLY_KEY,
  FIELDS,
  FOLLOWERS,
  VIEWERS,
  routeFor,
  validEmail,
  type Application,
  type ApplyHandoff,
} from "@/lib/apply";
import { site } from "@/lib/site";

/*
 * Streamer application. Answers are saved as they're typed (a draft per change, debounced),
 * so the team sees every applicant, even one who stops half-way. On submit, bigger channels
 * (100K+ followers or 500+ average viewers) go on to book a call; everyone else goes to the
 * plan page.
 */

const field =
  "h-12 w-full rounded-[13px] border border-border bg-bg px-4 text-[16px] text-fg outline-none placeholder:text-fg-subtle focus:border-electric focus:ring-4 focus:ring-electric/15";
const label = "mb-1.5 block text-sm font-medium text-fg";

const send = (body: object, keepalive = false) =>
  fetch("/api/apply", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    keepalive,
  });

export function ApplyForm({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [platform, setPlatform] = useState<"kick" | "twitch">("kick");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  // One id per applicant, so drafts and the final answer line up for the team.
  const idRef = useRef("");
  const timer = useRef(0);
  const lastSent = useRef("");

  const read = (): Application => {
    const f = new FormData(formRef.current!);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    return {
      platform,
      channel: get("channel"),
      followers: get("followers"),
      viewers: get("viewers"),
      email: get("email"),
      discord: get("discord"),
    };
  };

  const saveDraft = (keepalive = false) => {
    window.clearTimeout(timer.current);
    if (!formRef.current) return;
    const fields = read();
    // Nothing worth saving until there's a way to recognise them.
    if (!fields.channel && !fields.email) return;
    const key = FIELDS.map((k) => fields[k]).join("|");
    if (key === lastSent.current) return;
    lastSent.current = key;
    if (!idRef.current) idRef.current = crypto.randomUUID();
    send({ id: idRef.current, kind: "draft", fields }, keepalive).catch(() => {});
  };
  const queueDraft = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => saveDraft(), 900);
  };

  // Leaving the page (or closing the overlay's tab) still saves what was typed.
  useEffect(() => {
    const flush = () => document.visibilityState === "hidden" && saveDraft(true);
    document.addEventListener("visibilitychange", flush);
    return () => {
      document.removeEventListener("visibilitychange", flush);
      window.clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- saveDraft reads refs only
  }, []);

  return (
    <form
      ref={formRef}
      noValidate={false}
      className={
        compact
          ? "mt-6 grid gap-4 sm:grid-cols-2"
          : "mt-10 grid gap-5 rounded-[var(--radius-card)] border border-border bg-bg-subtle p-6 sm:grid-cols-2 sm:p-8"
      }
      onInput={queueDraft}
      onChange={queueDraft}
      onSubmit={async (e) => {
        e.preventDefault();
        const fields = read();
        if (!validEmail(fields.email)) {
          setError("Check your email address.");
          return;
        }
        setError("");
        setBusy(true);
        window.clearTimeout(timer.current);
        if (!idRef.current) idRef.current = crypto.randomUUID();
        const route = routeFor(fields.followers, fields.viewers);
        const website = String(new FormData(e.currentTarget).get("website") ?? "");
        // The next step doesn't wait on the network: the answer is already decided here.
        await Promise.race([
          send({ id: idRef.current, kind: "submit", fields, website }, true).catch(() => {}),
          new Promise((r) => setTimeout(r, 1500)),
        ]);
        const handoff: ApplyHandoff = { route, email: fields.email, channel: fields.channel };
        try {
          sessionStorage.setItem(APPLY_KEY, JSON.stringify(handoff));
        } catch {}
        router.push(route === "call" ? "/apply/call" : "/apply/plan");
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
              onClick={() => {
                setPlatform(p);
                queueDraft();
              }}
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
          maxLength={120}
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
          maxLength={120}
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={!!error}
          aria-describedby={error ? "apply-error" : undefined}
          className={field}
        />
      </div>
      <div>
        <label htmlFor="apply-discord" className={label}>
          Discord <span className="font-normal text-fg-muted">(optional)</span>
        </label>
        <input
          id="apply-discord"
          name="discord"
          maxLength={60}
          placeholder="username"
          className={field}
        />
      </div>
      {/* Spam trap: hidden from people, filled in by bots */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-px w-px opacity-0"
      />
      {error && (
        <p id="apply-error" role="alert" className="text-sm text-live sm:col-span-2">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="h-[3.25rem] rounded-[13px] bg-[linear-gradient(180deg,#3f80ff_0%,#1f55e0_55%,var(--color-royal)_100%)] text-[17px] font-medium text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_12px_28px_-12px_rgb(0_97_255/0.75)] transition-[filter,scale] select-none hover:brightness-110 active:scale-[0.98] disabled:opacity-70 sm:col-span-2"
      >
        {busy ? "One second…" : "Apply now"}
      </button>
      <p className="text-center text-[12px] text-fg-subtle sm:col-span-2">
        Questions?{" "}
        <a href={`mailto:${site.email}`} className="underline">
          {site.email}
        </a>
      </p>
    </form>
  );
}
