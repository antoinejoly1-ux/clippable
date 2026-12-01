import type { ReactNode } from "react";

export type ExpandingCard = {
  /** "01", "02"…: shown as "Step 1". */
  index: string;
  /** Short name of the step (kept for screen readers). */
  title: string;
  /** The visual at the top of the card. */
  visual: ReactNode;
  heading: ReactNode;
  body: ReactNode;
  /** Optional full-bleed background behind the visual (image or video). */
  background?: ReactNode;
  tone?: "light" | "dark";
};

/**
 * Step cards, simple: the visual on top (on a soft brand glow), then a "Step 1" pill, the
 * step in a few words and one line under it, centred. Three in a row on desktop, stacked on
 * phones. (Layout after the Content Rewards example the team liked.)
 */
export function ExpandingCards({
  cards,
  label,
}: {
  cards: ExpandingCard[];
  label: string;
  /** Kept for compatibility; every card now carries its own glow. */
  sky?: boolean;
}) {
  return (
    <ul className="xcards posters relative" aria-label={label}>
      {cards.map((c) => (
        <li
          key={c.index}
          tabIndex={0}
          aria-labelledby={`xcard-${c.index}`}
          className="xcard poster group/x isolate flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-border bg-bg-subtle text-fg outline-none focus-visible:ring-2 focus-visible:ring-link focus-visible:ring-inset"
        >
          {c.background}
          <div className="card-sky ui-light relative flex h-[19rem] items-center justify-center overflow-hidden px-6 sm:h-[20rem]">
            {c.visual}
          </div>
          <div className="relative flex flex-1 flex-col items-center px-6 pt-6 pb-7 text-center">
            <span className="flex items-center gap-2.5 text-[12px] font-semibold text-white">
              <span aria-hidden="true" className="h-px w-6 bg-border" />
              <span className="rounded-[6px] bg-royal px-2 py-1 leading-none">
                Step {Number(c.index)}
              </span>
              <span aria-hidden="true" className="h-px w-6 bg-border" />
            </span>
            <h3
              id={`xcard-${c.index}`}
              className="mt-4 text-[19px] font-medium tracking-[-0.02em] text-balance text-fg"
            >
              <span className="sr-only">{c.title}: </span>
              {c.heading}
            </h3>
            <p className="mt-1.5 text-[15px] text-pretty text-fg-muted">{c.body}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
