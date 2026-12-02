"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ConnectDemo } from "@/components/apply/connect-demo";
import { PlatformIcon, platforms } from "@/components/platform-icons";
import {
  APPLY_KEY,
  CHANNEL_PREFIX,
  FIELDS,
  FOLLOWERS,
  VIEWERS,
  routeFor,
  validEmail,
  type Application,
  type ApplyHandoff,
  type StreamPlatform,
} from "@/lib/apply";

/*
 * The streamer application, one question at a time (in the spirit of Typeform): pick where
 * you stream, paste your channel, tap your size, leave an email. Each answer moves you on
 * with a short slide; Enter continues, A–D picks, Back goes back. Answers are saved as they
 * come in (drafts), so the team sees every applicant, even one who stops half-way.
 *
 * With connectDemo (preview only), the first step offers "Connect with Kick / Twitch /
 * YouTube" instead, as a simulation of reading the stats from the platform.
 */

type Step = "platform" | "connect" | "channel" | "size" | "email";
const MANUAL: Step[] = ["platform", "channel", "size", "email"];

const OPTIONS: { id: StreamPlatform; label: string }[] = [
  { id: "kick", label: "Kick" },
  { id: "twitch", label: "Twitch" },
  { id: "youtube", label: "YouTube" },
  { id: "other", label: "Somewhere else" },
];

const send = (body: object, keepalive = false) =>
  fetch("/api/apply", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    keepalive,
  });

const EMPTY: Application = {
  platform: "",
  channel: "",
  followers: "",
  viewers: "",
  email: "",
  discord: "",
};

export function ApplyFlow({ connectDemo = false }: { connectDemo?: boolean }) {
  const [step, setStep] = useState<Step>("platform");
  const [dir, setDir] = useState<1 | -1>(1);
  const [a, setA] = useState<Application>(EMPTY);
  const [connected, setConnected] = useState(false);
  // With the connect demo, the manual questions are the fallback ("Stream somewhere else?").
  const [manual, setManual] = useState(!connectDemo);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const idRef = useRef("");
  const lastSent = useRef("");
  const timer = useRef(0);
  const advance = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const path: Step[] = connected ? ["platform", "connect", "email"] : MANUAL;
  const at = Math.max(0, path.indexOf(step));
  const progress = (at + (step === "email" && validEmail(a.email) ? 1 : 0)) / path.length;

  /* Drafts: saved shortly after each change, and when the tab is hidden. */
  const saveDraft = (next: Application, keepalive = false) => {
    if (!next.channel && !next.email) return;
    const key = FIELDS.map((k) => next[k]).join("|");
    if (key === lastSent.current) return;
    lastSent.current = key;
    if (!idRef.current) idRef.current = crypto.randomUUID();
    send({ id: idRef.current, kind: "draft", fields: next }, keepalive).catch(() => {});
  };
  const latest = useRef(a);
  useEffect(() => {
    latest.current = a;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => saveDraft(a), 900);
  }, [a]);
  useEffect(() => {
    const flush = () => document.visibilityState === "hidden" && saveDraft(latest.current, true);
    document.addEventListener("visibilitychange", flush);
    return () => {
      document.removeEventListener("visibilitychange", flush);
      window.clearTimeout(timer.current);
      window.clearTimeout(advance.current);
    };
  }, []);

  const go = (to: Step, d: 1 | -1 = 1) => {
    window.clearTimeout(advance.current);
    setError("");
    setDir(d);
    setStep(to);
  };
  const next = () => {
    if (step === "channel" && !a.channel.trim()) return setError("Paste your channel link.");
    if (step === "size" && !(a.followers && a.viewers))
      return setError("Pick both, roughly is fine.");
    if (step === "email") return submit();
    const i = path.indexOf(step);
    if (i < path.length - 1) go(path[i + 1]);
  };
  const back = () => {
    const i = path.indexOf(step);
    if (step === "connect") setConnected(false);
    if (i > 0) go(path[i - 1], -1);
    else if (connectDemo && manual) {
      setManual(false);
      go("platform", -1);
    }
  };
  /** Picks move on by themselves, after a beat so the choice is seen. */
  const soon = (fn: () => void) => {
    window.clearTimeout(advance.current);
    advance.current = window.setTimeout(fn, 380);
  };

  const submit = async () => {
    if (!validEmail(a.email)) return setError("That email doesn't look right.");
    setError("");
    setBusy(true);
    window.clearTimeout(timer.current);
    if (!idRef.current) idRef.current = crypto.randomUUID();
    const route = routeFor(a.followers, a.viewers);
    await Promise.race([
      send({ id: idRef.current, kind: "submit", fields: a }, true).catch(() => {}),
      new Promise((r) => setTimeout(r, 1500)),
    ]);
    const handoff: ApplyHandoff = { route, email: a.email, channel: a.channel };
    try {
      sessionStorage.setItem(APPLY_KEY, JSON.stringify(handoff));
    } catch {}
    // A full load, so the next page starts in the light theme.
    window.location.assign(route === "call" ? "/apply/call" : "/apply/plan");
  };

  // Typing focuses the field of a text step as it arrives.
  useEffect(() => {
    if (step === "channel" || step === "email") inputRef.current?.focus({ preventScroll: true });
  }, [step]);

  // A–D picks the platform, Enter continues. Listened for on the whole overlay, since focus
  // often sits on its close button rather than inside the flow.
  const rootRef = useRef<HTMLDivElement>(null);
  const onKey = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    onKey.current = (e) => {
      const t = e.target as HTMLElement;
      const typing = t instanceof HTMLInputElement;
      if (e.key === "Enter" && !(t instanceof HTMLButtonElement) && (typing || step === "size")) {
        e.preventDefault();
        next();
        return;
      }
      if (step === "platform" && manual && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const i = "abcd".indexOf(e.key.toLowerCase());
        if (i >= 0) {
          e.preventDefault();
          pickPlatform(OPTIONS[i].id);
        }
      }
    };
  });
  useEffect(() => {
    const scope = rootRef.current?.closest("dialog") ?? document;
    const h = (e: Event) => {
      if (rootRef.current?.offsetParent) onKey.current(e as KeyboardEvent);
    };
    scope.addEventListener("keydown", h);
    return () => scope.removeEventListener("keydown", h);
  }, []);
  const pickPlatform = (p: StreamPlatform) => {
    setA((v) => ({ ...v, platform: p }));
    soon(() => go("channel"));
  };

  let body: ReactNode;
  if (step === "platform" && !manual) {
    body = (
      <ConnectDemo
        onManual={() => {
          setManual(true);
          go("platform");
        }}
        onConnected={(r) => {
          setA((v) => ({ ...v, ...r }));
          setConnected(true);
          go("connect");
        }}
      />
    );
  } else if (step === "platform") {
    body = (
      <Question title="Where do you stream?" hint="Pick one">
        <div role="radiogroup" aria-label="Where do you stream?" className="mt-6 grid gap-2.5">
          {OPTIONS.map((o, i) => {
            const on = a.platform === o.id;
            return (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => pickPlatform(o.id)}
                className={`tf-choice group flex h-16 items-center gap-4 rounded-[14px] border px-3 text-left transition-[border-color,background-color,scale] duration-200 active:scale-[0.985] ${
                  on
                    ? "border-royal bg-[color-mix(in_oklab,var(--color-blue)_8%,white)]"
                    : "border-border bg-bg hover:border-[color-mix(in_oklab,var(--color-blue)_45%,var(--border))]"
                }`}
              >
                <PlatformTile id={o.id} />
                <span className="flex-1 text-[17px] font-medium text-fg">{o.label}</span>
                <span
                  className={`flex size-7 items-center justify-center rounded-[7px] border text-[12px] font-semibold transition-colors ${
                    on ? "border-royal bg-royal text-white" : "border-border text-fg-subtle"
                  }`}
                >
                  {on ? <Tick /> : String.fromCharCode(65 + i)}
                </span>
              </button>
            );
          })}
        </div>
      </Question>
    );
  } else if (step === "connect") {
    body = (
      <Question title="Here's what we found." hint="Read from your channel (demo)">
        <div className="mt-6 grid grid-cols-2 gap-2.5">
          <Stat label="Followers" value={a.followers} />
          <Stat label="Average viewers" value={a.viewers} />
        </div>
        <p className="mt-4 text-[15px] text-fg-muted">
          Channel: <span className="font-medium text-fg">{a.channel}</span>
        </p>
      </Question>
    );
  } else if (step === "channel") {
    const prefix = a.platform ? CHANNEL_PREFIX[a.platform] : "";
    body = (
      <Question
        title={
          a.platform && a.platform !== "other" ? (
            <>
              What&rsquo;s your{" "}
              <span
                className="relative -top-[0.08em] mx-[0.08em] inline-flex size-[1.05em] items-center justify-center rounded-[0.24em] align-middle"
                style={{ backgroundColor: platforms[a.platform].color }}
              >
                <PlatformIcon
                  platform={a.platform}
                  className={`size-[0.6em] ${a.platform === "kick" ? "text-black" : "text-white"}`}
                />
                <span className="sr-only">{platforms[a.platform].title}</span>
              </span>{" "}
              channel?
            </>
          ) : (
            "What's your channel?"
          )
        }
        hint={prefix ? "Your username is enough" : "Paste the link"}
      >
        <label className="tf-line mt-8 flex items-baseline gap-1 border-b-2 border-border pb-2 transition-colors focus-within:border-royal">
          {prefix && (
            <span className="shrink-0 text-[clamp(1.25rem,4vw,1.6rem)] text-fg-subtle">
              {prefix}
            </span>
          )}
          <input
            ref={inputRef}
            value={
              a.channel.startsWith(prefix) && prefix ? a.channel.slice(prefix.length) : a.channel
            }
            onChange={(e) => {
              const v = e.target.value.replace(/^https?:\/\//, "").replace(/^www\./, "");
              const handle = prefix && v.startsWith(prefix) ? v.slice(prefix.length) : v;
              setA((x) => ({ ...x, channel: prefix ? prefix + handle : handle }));
            }}
            maxLength={100}
            aria-label="Channel"
            placeholder={prefix ? "yourname" : "link to your channel"}
            autoComplete="off"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent text-[clamp(1.25rem,4vw,1.6rem)] text-fg outline-none placeholder:text-fg-subtle/60"
          />
        </label>
      </Question>
    );
  } else if (step === "size") {
    const pick = (k: "followers" | "viewers", v: string) => {
      const nextA = { ...a, [k]: v };
      setA(nextA);
      if (nextA.followers && nextA.viewers) soon(() => go("email"));
    };
    body = (
      <Question title="How big is your channel?" hint="Roughly is fine">
        <Chips
          label="Followers"
          options={FOLLOWERS}
          value={a.followers}
          onPick={(v) => pick("followers", v)}
        />
        <Chips
          label="Average viewers per stream"
          options={VIEWERS}
          value={a.viewers}
          onPick={(v) => pick("viewers", v)}
        />
      </Question>
    );
  } else {
    body = (
      <Question title="Last one: your email." hint="We'll create your Clippable account with it.">
        <label className="tf-line mt-8 flex border-b-2 border-border pb-2 transition-colors focus-within:border-royal">
          <input
            ref={inputRef}
            type="email"
            value={a.email}
            onChange={(e) => setA((x) => ({ ...x, email: e.target.value.trim() }))}
            maxLength={120}
            aria-label="Email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            className="min-w-0 flex-1 bg-transparent text-[clamp(1.25rem,4vw,1.6rem)] text-fg outline-none placeholder:text-fg-subtle/60"
          />
        </label>
      </Question>
    );
  }

  const textStep = step === "channel" || step === "email";
  return (
    <div ref={rootRef} className="flex min-h-[min(34rem,calc(100svh-6rem))] flex-col">
      {/* Progress: the whole top row (the dialog's close button sits at its right end) */}
      <div className="flex h-9 items-center pr-12">
        <div
          role="progressbar"
          aria-label="Application progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          className="h-2 flex-1 overflow-hidden rounded-full bg-bg-subtle"
        >
          <div
            className="h-full rounded-full bg-[linear-gradient(90deg,var(--color-sky),var(--color-blue)_55%,var(--color-royal))] transition-[width] duration-500 ease-[var(--ease-out-expo)]"
            style={{ width: `${Math.max(6, progress * 100)}%` }}
          />
        </div>
      </div>

      <div className="relative flex flex-1 flex-col justify-center py-8">
        <div key={step} className={dir > 0 ? "tf-fwd" : "tf-back"}>
          {body}
        </div>
      </div>

      <div className="min-h-[3.25rem]">
        {error && (
          <p role="alert" className="mb-3 text-[14px] font-medium text-live">
            {error}
          </p>
        )}
        <div className="flex items-center gap-4">
          {(at > 0 || (connectDemo && manual)) && (
            <button
              type="button"
              onClick={back}
              aria-label="Back"
              className="flex size-12 shrink-0 items-center justify-center rounded-[12px] border border-border text-fg-muted transition-colors hover:text-fg"
            >
              <svg viewBox="0 0 16 16" className="size-4" fill="none" aria-hidden="true">
                <path
                  d="M10 3 5 8l5 5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          )}
          {(textStep || step === "connect") && (
            <>
              <button
                type="button"
                onClick={next}
                disabled={busy}
                className="h-12 rounded-[12px] bg-royal px-6 text-[16px] font-medium text-white shadow-[0_10px_24px_-12px_rgb(32_79_206/0.8)] transition-[filter,scale] hover:brightness-110 active:scale-[0.97] disabled:opacity-70"
              >
                {step === "email" ? (busy ? "Sending…" : "Submit application") : "OK"}
              </button>
              <span className="hidden text-[13px] text-fg-subtle sm:inline">
                press <span className="font-medium text-fg-muted">Enter ↵</span>
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Question({
  title,
  hint,
  children,
}: {
  title: ReactNode;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="contents">
        <span className="block text-[clamp(1.6rem,4.6vw,2.1rem)] leading-[1.08] font-medium tracking-[-0.035em] text-balance text-fg">
          {title}
        </span>
      </legend>
      {hint && <p className="mt-2 text-[15px] text-fg-muted">{hint}</p>}
      {children}
    </fieldset>
  );
}

function PlatformTile({ id }: { id: StreamPlatform }) {
  if (id === "other")
    return (
      <span className="flex size-10 items-center justify-center rounded-[10px] bg-royal text-white">
        <svg viewBox="0 0 20 20" className="size-5" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.6" />
          <path
            d="M2.5 10h15M10 2.5c2.2 2.3 2.2 12.7 0 15M10 2.5c-2.2 2.3-2.2 12.7 0 15"
            stroke="currentColor"
            strokeWidth="1.4"
          />
        </svg>
      </span>
    );
  return (
    <span
      className="flex size-10 items-center justify-center rounded-[10px]"
      style={{ backgroundColor: platforms[id].color }}
    >
      <PlatformIcon
        platform={id}
        className={`size-5 ${id === "kick" ? "text-black" : "text-white"}`}
      />
    </span>
  );
}

function Chips({
  label,
  options,
  value,
  onPick,
}: {
  label: string;
  options: readonly string[];
  value: string;
  onPick: (v: string) => void;
}) {
  return (
    <div className="mt-6">
      <p className="mb-2.5 text-[14px] font-medium text-fg">{label}</p>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value === o;
          return (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onPick(o)}
              className={`h-11 rounded-[11px] border px-4 text-[15px] font-medium transition-[border-color,background-color,color,scale] duration-200 active:scale-[0.97] ${
                on
                  ? "border-royal bg-royal text-white"
                  : "border-border bg-bg text-fg hover:border-[color-mix(in_oklab,var(--color-blue)_45%,var(--border))]"
              }`}
            >
              {o}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[12px] border border-border bg-bg-subtle p-4">
      <p className="text-[13px] text-fg-muted">{label}</p>
      <p className="mt-1 text-[22px] font-semibold tracking-[-0.02em] text-fg">{value}</p>
    </div>
  );
}

export function Tick() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden="true">
      <path
        d="M3.5 8.5 6.5 11.5 12.5 4.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
