import type { CSSProperties, ReactNode } from "react";

export type ExpandingCard = {
  /** The step number, shown on the chip ("Step 1"). */
  step: number;
  /** The visual in the middle of the card. */
  visual: ReactNode;
  /** The headline under the chip, e.g. "Pick your streamers". */
  heading: ReactNode;
  /** One line under the headline. */
  body: ReactNode;
  /** Optional full-bleed background behind the dot grid (image or video). */
  background?: ReactNode;
  tone?: "light" | "dark";
};

/**
 * Three cards at a third each. Hover or focus one and it takes 40% of the row while the
 * others take 30% each. Stacks on small screens.
 */
export function ExpandingCards({
  cards,
  label,
  sky = false,
  skyAt = "bottom",
}: {
  cards: ExpandingCard[];
  label: string;
  /**
   * One hero-style sky across the whole row. Each card is a window onto it (each card holds
   * a row-wide layer shifted by its index, see .xcard > .steps-sky), so the gradient reads as one
   * piece even while the cards resize. Phones stack the cards, so each gets the full sky.
   */
  sky?: boolean;
  /**
   * Where the sky sits. "bottom" (default): it rises behind the copy, which is white.
   * "top": it hangs behind the visuals, and the copy sits on the light part below in ink,
   * with a blue Step chip.
   */
  skyAt?: "top" | "bottom";
}) {
  return (
    <>
      <ul className="xcards relative" aria-label={label}>
        {cards.map((c, i) => {
          const dark = c.tone === "dark";
          // A sky at the bottom puts the copy on its dark part; at the top the copy is on light.
          const skyTop = sky && skyAt === "top";
          const copyLight = dark || (sky && !skyTop);
          return (
            <li
              key={c.step}
              tabIndex={0}
              style={{ "--i": i } as CSSProperties}
              aria-labelledby={`xcard-${c.step}`}
              className={`xcard edge ${skyTop ? "sky-top" : ""} group/x isolate flex flex-col rounded-[var(--radius-card)] outline-none [clip-path:inset(0_round_var(--radius-card))] focus-visible:ring-2 focus-visible:ring-link focus-visible:ring-inset max-lg:relative max-lg:h-auto max-lg:min-h-[31rem] lg:h-[33.5rem] ${
                dark ? "bg-midnight text-white" : "bg-bg-subtle text-fg"
              }`}
            >
              {c.background}
              <div aria-hidden="true" className="night-lift -z-10" />
              {sky && (
                <>
                  <div
                    aria-hidden="true"
                    className={`steps-sky ${skyTop ? "steps-sky-top" : ""} pointer-events-none absolute inset-0 -z-10`}
                  />
                  <div
                    aria-hidden="true"
                    className="grain pointer-events-none absolute inset-0 -z-10"
                  />
                </>
              )}
              <div className="xcard-fade ui-light relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-6 pt-6 transition-[transform,opacity] duration-[var(--xdur)] ease-[var(--spring)] max-lg:py-8">
                {c.visual}
              </div>
              {/* Centred: a white "Step 1" chip, then the step in one line. */}
              <div className="xcard-fade relative flex flex-col items-center px-7 pt-2 pb-9 text-center transition-opacity duration-[var(--xdur)] ease-[var(--spring)]">
                <span
                  className={`step-chip ${skyTop ? "step-chip-blue text-white" : "text-midnight"} inline-flex h-8 items-center rounded-[9px] px-3.5 text-[13px] font-semibold tracking-[-0.005em]`}
                >
                  Step {c.step}
                </span>
                <h3
                  id={`xcard-${c.step}`}
                  className={`mt-4 max-w-[16ch] text-[clamp(1.6rem,2.3vw,2.2rem)] leading-[1.08] font-medium tracking-[-0.035em] text-balance ${copyLight ? "text-white" : "text-fg"}`}
                >
                  {c.heading}
                </h3>
                <p
                  className={`mt-2.5 max-w-[34ch] text-[clamp(0.95rem,1.1vw,1.05rem)] leading-snug text-pretty ${copyLight ? "text-white/75" : "text-fg-muted"}`}
                >
                  {c.body}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
