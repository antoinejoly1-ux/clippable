"use client";

import { useEffect, useRef } from "react";
import { ApplyFlow } from "@/components/apply/apply-flow";

/**
 * The streamer application, as an overlay. Any link to "#apply" opens it (hero CTA, menu,
 * closing banner), so the page itself stays visual.
 */
export function ApplyDialog({ connectDemo = false }: { connectDemo?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href="#apply"]');
      if (!a) return;
      e.preventDefault();
      e.stopImmediatePropagation(); // keep the smooth-scroll from chasing the anchor
      if (!d.open) d.showModal();
    };
    // Capture phase, so it runs before the smooth-scroll's anchor handler.
    document.addEventListener("click", onClick, true);
    const onBackdrop = (e: MouseEvent) => {
      if (e.target === d) d.close();
    };
    d.addEventListener("click", onBackdrop);
    return () => {
      document.removeEventListener("click", onClick, true);
      d.removeEventListener("click", onBackdrop);
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="apply-title"
      className="apply-dialog ui-light m-auto w-[min(40rem,calc(100vw-1.5rem))] rounded-[24px] bg-bg p-0 text-fg shadow-[0_40px_100px_-30px_rgb(1_8_43/0.6)] backdrop:bg-midnight/60 backdrop:backdrop-blur-sm"
    >
      <div className="relative max-h-[calc(100svh-2rem)] overflow-y-auto p-6 sm:p-8 sm:[&>button:first-child]:top-8 sm:[&>button:first-child]:right-8">
        <button
          type="button"
          aria-label="Close"
          onClick={() => ref.current?.close()}
          className="absolute top-6 right-6 z-10 flex size-9 items-center justify-center rounded-full border border-border text-fg-muted transition-colors hover:text-fg"
        >
          <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden="true">
            <path
              d="m4 4 8 8m0-8-8 8"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>
        <h2 id="apply-title" className="sr-only">
          Apply as a streamer
        </h2>
        <div>
          <ApplyFlow connectDemo={connectDemo} />
        </div>
      </div>
    </dialog>
  );
}
