"use client";

import { useRef, useState } from "react";
import { makeTimeline, reducedMotion, useWhileVisible } from "@/components/steps/step-visuals";

/*
 * A clipper's week, as money and views: the total counts up when the banner comes into view,
 * and the days' bars rise one after another. Illustrative numbers.
 * TODO(client): swap for real averages once there are some to quote.
 */
const EARNED = 1284.6;
const VIEWS = 1_070_000;
const DAYS = [0.35, 0.5, 0.42, 0.68, 0.6, 0.85, 1];

const money = (v: number) =>
  `$${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const views = (v: number) =>
  v >= 1_000_000 ? `${(v / 1_000_000).toFixed(2)}M` : `${Math.round(v / 1000)}K`;

export function EarningsCard({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(0);

  useWhileVisible(ref, () => {
    if (reducedMotion()) {
      const id = window.setTimeout(() => setT(1), 0);
      return () => window.clearTimeout(id);
    }
    const tl = makeTimeline();
    let raf = 0;
    tl.at(300, () => {
      const t0 = performance.now();
      const step = (now: number) => {
        const x = Math.min(1, (now - t0) / 1800);
        setT(1 - (1 - x) ** 3);
        if (x < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    });
    return () => {
      tl.clear();
      cancelAnimationFrame(raf);
    };
  });

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`ui-light w-[15.5rem] rounded-[16px] bg-white p-4 text-midnight shadow-[0_30px_60px_-24px_rgb(1_8_43/0.7)] ring-1 ring-black/5 ${className}`}
    >
      <div className="flex items-center justify-between text-[12px] font-medium text-fg-muted">
        <span>Your earnings</span>
        <span className="rounded-full bg-success/12 px-2 py-0.5 text-[11px] font-semibold text-success">
          This week
        </span>
      </div>
      <p className="mt-1.5 text-[1.9rem] leading-none font-semibold tracking-[-0.04em] tabular-nums">
        {money(EARNED * t)}
      </p>
      <p className="mt-1.5 text-[12px] text-fg-muted tabular-nums">
        ▶ {views(VIEWS * t)} views · paid per 1,000
      </p>
      <div className="mt-3 flex h-12 items-end gap-1.5">
        {DAYS.map((d, i) => (
          <span
            key={i}
            className="flex-1 rounded-[4px] bg-[linear-gradient(180deg,#4a8bff,var(--color-royal))]"
            style={{
              height: `${Math.max(6, d * 100 * Math.min(1, Math.max(0, t * 1.6 - i * 0.09)))}%`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
