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
        className={`block aspect-[4/3] w-full ${bordered ? "border-b border-border" : ""}`}
        style={{ backgroundColor: hex }}
      />
      <span className="flex flex-col gap-0.5 px-3.5 pt-3 pb-3.5">
        <span className="flex items-baseline justify-between gap-2">
          <span className="text-[15px] font-medium text-fg">{name}</span>
          <span
            aria-live="polite"
            className={`text-xs font-medium transition-opacity duration-300 ${state === "idle" ? "opacity-0" : "opacity-100"} ${state === "failed" ? "text-fg-muted" : "text-link"}`}
          >
            {state === "copied" ? "Copied" : state === "failed" ? "Copy failed" : ""}
          </span>
        </span>
        <span className="font-mono text-[13px] text-fg-muted uppercase">{hex}</span>
        <span className="font-mono text-[13px] text-fg-muted">RGB {rgb}</span>
        <span className="mt-1 text-[13px] text-fg-muted">{use}</span>
      </span>
    </button>
  );
}
