"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { APPLY_KEY, type ApplyHandoff } from "@/lib/apply";

/** What the form left for this tab (who applied), or null when the page was opened directly. */
export function useApplicant(): ApplyHandoff | null {
  const raw = useSyncExternalStore(
    () => () => {},
    () => {
      try {
        return sessionStorage.getItem(APPLY_KEY) ?? "";
      } catch {
        return "";
      }
    },
    () => "",
  );
  try {
    const v: unknown = raw ? JSON.parse(raw) : null;
    if (!v || typeof v !== "object") return null;
    const o = v as Record<string, unknown>;
    if (typeof o.email !== "string" || typeof o.channel !== "string") return null;
    return { route: o.route === "call" ? "call" : "plan", email: o.email, channel: o.channel };
  } catch {
    return null;
  }
}

/** "Applied as kick.com/you": a quiet confirmation line under the headline. */
export function AppliedAs() {
  const a = useApplicant();
  if (!a) return null;
  return (
    <p className="mt-4 text-[15px] text-fg-muted">
      Application received for <span className="font-medium text-fg">{a.channel}</span>. We&rsquo;ll
      reach you at <span className="font-medium text-fg">{a.email}</span>.
    </p>
  );
}

/** The booking embed, with the applicant's email filled in when we have it. */
export function BookingFrame({ url }: { url: string }) {
  const a = useApplicant();
  const src = new URL(url);
  if (a?.email) src.searchParams.set("email", a.email);
  return (
    <iframe
      src={src.toString()}
      title="Book a call with the Clippable team"
      loading="lazy"
      className="h-[44rem] w-full rounded-[var(--radius-card)] border border-border bg-bg"
    />
  );
}

/** "Ends in 2d 04h 12m": for a timed promotion. Gone once it ends. */
export function Countdown({ until }: { until: string }) {
  const end = Date.parse(until);
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);
  if (now == null || !(end > now)) return null;
  const m = Math.floor((end - now) / 60_000);
  const d = Math.floor(m / 1440);
  const h = Math.floor((m % 1440) / 60);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <p className="mt-3 text-[13px] font-medium text-live tabular-nums">
      Offer ends in {d > 0 && `${d}d `}
      {pad(h)}h {pad(m % 60)}m
    </p>
  );
}
