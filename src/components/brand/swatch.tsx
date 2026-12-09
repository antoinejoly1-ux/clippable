"use client";

import { useEffect, useState } from "react";

/** A colour chip that copies its hex code on click, and says so. */
export function Swatch({
  name,
  hex,
  rgb,
  use,
  bordered = false,
}: {
  name: string;
  hex: string;
  rgb: string;
  use: string;
  bordered?: boolean;
}) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const t = setTimeout(() => setState("idle"), 1600);
    return () => clearTimeout(t);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(hex);
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`${name}, ${hex}. Copy hex code`}
      className="group flex h-full w-full flex-col overflow-hidden rounded-card border border-border bg-bg text-left transition-[scale,box-shadow] duration-300 ease-out select-none [-webkit-tap-highlight-color:transparent] hover:shadow-[0_10px_30px_-18px_rgb(1_8_43/0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus)] active:scale-[0.98]"
    >
      <span
        aria-hidden="true"
        className={`relative block aspect-[4/3] w-full ${bordered ? "border-b border-border" : ""}`}
        style={{ backgroundColor: hex }}
      >
        {/* The hint: "Copy" on hover or keyboard focus, then "Copied" once it's done. */}
        <span
          className={`absolute top-2.5 right-2.5 inline-flex h-7 items-center gap-1.5 rounded-control bg-bg/90 px-2.5 text-xs font-medium shadow-[0_4px_14px_-6px_rgb(1_8_43/0.35)] ring-1 ring-border backdrop-blur-sm transition-opacity duration-200 ${state === "idle" ? "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100" : "opacity-100"} ${state === "copied" ? "text-link" : "text-fg"}`}
        >
          {state === "copied" ? (
            <svg
              viewBox="0 0 16 16"
              className="size-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M3.5 8.5l3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 16 16"
              className="size-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
              <path d="M10.5 3.5v-.5A1.5 1.5 0 0 0 9 1.5H4A1.5 1.5 0 0 0 2.5 3v5A1.5 1.5 0 0 0 4 9.5h.5" />
            </svg>
          )}
          {state === "copied" ? "Copied" : state === "failed" ? "Copy failed" : "Copy"}
        </span>
      </span>
      <span className="flex flex-col gap-0.5 px-3.5 pt-3 pb-3.5">
        <span className="text-[15px] font-medium text-fg">{name}</span>
        <span aria-live="polite" className="sr-only">
          {state === "copied" ? `${hex} copied` : state === "failed" ? "Copy failed" : ""}
        </span>
        <span className="font-mono text-[13px] text-fg-muted uppercase">{hex}</span>
        <span className="font-mono text-[13px] text-fg-muted">RGB {rgb}</span>
        <span className="mt-1 text-[13px] text-fg-muted">{use}</span>
      </span>
    </button>
  );
}
