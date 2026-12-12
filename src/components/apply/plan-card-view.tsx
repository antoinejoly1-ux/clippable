"use client";

import { useId, useState } from "react";
import { Countdown } from "@/components/apply/applicant";
import { Button } from "@/components/button";
import type { Audience, Feature, PlanOption } from "@/lib/offer";

/**
 * The plan card (see plan-card.tsx). Above it, a switch between the billing options (e.g.
 * Monthly / Quarterly / Yearly), each with its discount. Inside a blue frame with a tab on top: on the left the plan name with its % off,
 * the price (regular struck through, beta price in blue) and the button sitting on a tray that
 * says what annual saves; on the right what the plan does, side by side for clippers and for
 * streamers, each opened by one plain line. Stacks on phones.
 */
export function PlanCardView({
  name,
  tab,
  terms,
  endsAt,
  options,
  defaultId,
  audiences,
  ctaLabel,
  ctaHref,
}: {
  name: string;
  tab: string;
  terms?: string;
  endsAt?: string;
  /** The billing choices (tabs above the card). */
  options: PlanOption[];
  /** The tab selected at first. */
  defaultId: string;
  audiences: Audience[];
  ctaLabel: string;
  ctaHref: string;
}) {
  const [billing, setBilling] = useState(defaultId);
  const [openList, setOpenList] = useState<string | null>(null); // phones: unfolded audience
  const deal = options.find((o) => o.id === billing) ?? options[0];
  const struck = deal.pctOff > 0 && deal.was != null;

  return (
    <div className="mx-auto w-full max-w-[72rem]">
      {/* Monthly / Annual */}
      <div className="flex justify-center">
        <div
          role="group"
          aria-label="Billing"
          className="inline-flex rounded-[12px] bg-white p-1 shadow-[0_1px_2px_rgb(1_8_43/0.08),0_8px_24px_-12px_rgb(1_8_43/0.25)] ring-1 ring-border"
        >
          {options.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={billing === o.id}
              onClick={() => setBilling(o.id)}
              className={`flex h-10 items-center gap-2 rounded-[9px] px-4 text-[15px] font-semibold transition-colors sm:px-5 ${
                billing === o.id ? "bg-midnight text-white" : "text-fg-muted hover:text-fg"
              }`}
            >
              {o.label}
              {o.chip && (
                <span
                  className={`${billing === o.id ? "" : "hidden sm:inline"} rounded-[6px] bg-sky px-1.5 py-0.5 text-[12px] leading-none font-bold text-midnight`}
                >
                  {o.chip}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <section
        aria-labelledby="plan-name"
        className="plan-frame mt-4 rounded-[28px] p-[5px] text-white"
      >
        {/* The tab */}
        <p className="flex items-center justify-center gap-2 px-4 py-2 text-center text-[15px] font-semibold">
          <svg
            viewBox="0 0 20 20"
            className="size-[18px] shrink-0"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M5.2 3h9.6l3.7 4.6L10 17.5 1.5 7.6zm1 1.6L3.9 7.3h3.2zm7.6 0-.9 2.7h3.2zM8.4 4.6 7.6 7.3h4.8l-.8-2.7zm-1 4.3 2.6 6 2.6-6z" />
          </svg>
          {tab}
        </p>

        <div className="plan-inner grid gap-4 rounded-[23px] p-4 sm:gap-6 sm:p-8 lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] lg:gap-10 lg:p-8 [@media(max-height:820px)]:lg:py-6">
          {/* Left: the plan and the price */}
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-3">
              <h2
                id="plan-name"
                className="text-[clamp(1.75rem,3vw,2.25rem)] leading-none font-extrabold tracking-[-0.02em] uppercase"
              >
                {name}
              </h2>
              {struck && (
                <span className="rounded-[6px] bg-sky px-2 py-1 text-[13px] leading-none font-extrabold text-midnight uppercase italic">
                  <RollingNumber value={deal.pctOff} />% off
                  {deal.pctNote && <span className="normal-case"> {deal.pctNote}</span>}
                </span>
              )}
            </div>
            <p className="mt-2 hidden text-[15px] text-white/60 sm:block [@media(max-height:820px)]:sm:hidden">
              Everything, for clippers and streamers. Nothing counted.
            </p>

            <div className="mt-3 sm:mt-6">
              <p className="flex flex-wrap items-end gap-x-3 gap-y-1">
                {struck && (
                  <s className="text-[1.75rem] leading-none font-semibold text-white/50 decoration-live decoration-[3px]">
                    <span className="sr-only">Regular price </span>${deal.was}
                  </s>
                )}
                <span className="text-[2.9rem] leading-[0.85] font-semibold tracking-[-0.04em] text-sky sm:text-[3.5rem]">
                  $<RollingNumber value={deal.price} />
                </span>
                <span className="pb-1 text-[16px] text-white/55">/ month</span>
              </p>
              <p className="mt-3 grid text-[14px] text-white/60">
                {options.map((o) => (
                  <span
                    key={o.id}
                    aria-hidden={billing !== o.id}
                    className={`col-start-1 row-start-1 transition duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none ${
                      billing === o.id ? "opacity-100" : "translate-y-1 opacity-0"
                    }`}
                  >
                    {o.billed} {terms}
                  </span>
                ))}
              </p>
              {endsAt && <Countdown until={endsAt} />}

              {/* The button on its tray: what annual saves, like Higgsfield */}
              <div className="mt-4 rounded-[18px] sm:mt-5 sm:bg-white/[0.06] sm:ring-1 sm:ring-white/10">
                <Button href={ctaHref} size="lg" className="w-full justify-center">
                  {ctaLabel}
                </Button>
                <p className="hidden px-4 py-3.5 text-center text-[15px] text-white/50 sm:block">
                  {deal.save ? (
                    <>
                      <span className="font-semibold text-white">{deal.save[0]}</span>{" "}
                      {deal.save[1]}
                    </>
                  ) : deal.upsell ? (
                    <button
                      type="button"
                      onClick={() => setBilling(deal.upsell!.to)}
                      className="hover:text-white"
                    >
                      <span className="font-semibold text-white">{deal.upsell.text[0]}</span>{" "}
                      {deal.upsell.text[1]}
                    </button>
                  ) : null}
                </p>
              </div>
            </div>
          </div>

          {/* Right: what it does, for each side */}
          <div className="border-white/10 lg:border-l lg:pl-10">
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:h-full lg:gap-4">
              {audiences.map((a) => (
                <AudienceColumn
                  key={a.title}
                  a={a}
                  open={openList === a.title}
                  anyOpen={openList !== null}
                  onToggle={() => setOpenList((o) => (o === a.title ? null : a.title))}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/** One side of the plan, in its own box: a badge, its name and one line, then the list. */
function AudienceColumn({
  a,
  open,
  anyOpen,
  onToggle,
}: {
  a: Audience;
  /** Phones and tablets: this list is unfolded. */
  open: boolean;
  /** One of the lists is unfolded: both go full width, the open one last. */
  anyOpen: boolean;
  onToggle: () => void;
}) {
  const clipper = a.title.toLowerCase().includes("clipper");
  return (
    <div
      className={`rounded-[14px] bg-white/[0.045] p-2.5 ring-1 ring-white/10 sm:p-5 lg:order-none lg:col-span-1 lg:rounded-[16px] lg:p-4 ${
        anyOpen ? `col-span-2 ${open ? "order-last" : ""}` : ""
      }`}
    >
      {/* Phones and tablets: badge, title and a chevron; tap to unfold the list */}
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex w-full items-center gap-1.5 text-left min-[380px]:gap-2 sm:gap-3 lg:hidden"
      >
        <AudienceBadge clipper={clipper} compact />
        <span className="min-w-0 truncate text-[14px] font-semibold tracking-[-0.01em] min-[380px]:text-[15px] sm:text-[16px]">
          <span className="hidden sm:inline">For </span>
          {a.title.replace(/^For /, "").replace(/^./, (c) => c.toUpperCase())}
        </span>
        <svg
          viewBox="0 0 16 16"
          className={`ml-auto size-4 shrink-0 text-white/60 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 6l4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {/* Desktop: always open */}
      <div className="hidden lg:block">
        <AudienceBadge clipper={clipper} />
        <h3 className="mt-3.5 text-[18px] font-semibold tracking-[-0.01em]">{a.title}</h3>
        <p className="mt-1 text-[14px] leading-snug text-white/60 [@media(max-height:820px)]:hidden">
          {a.intro}
        </p>
      </div>
      <ul
        className={`mt-3 flex-col gap-3 border-t border-white/10 pt-4 sm:mt-4 lg:flex [@media(max-height:820px)]:gap-2.5 [@media(max-height:820px)]:pt-3 ${
          open ? "flex" : "hidden"
        }`}
      >
        {a.features.map((f) => (
          <FeatureRow key={f.label} f={f} />
        ))}
      </ul>
    </div>
  );
}

/** CLIP (scissors, blue) for clippers, LIVE (pulsing dot, red) for streamers. */
function AudienceBadge({ clipper, compact = false }: { clipper: boolean; compact?: boolean }) {
  // compact: phones show just the icon, so the label and chevron fit half a card
  const word = compact ? "hidden sm:inline" : "";
  return clipper ? (
    <span className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-[7px] bg-royal px-2.5 text-[12px] font-extrabold tracking-[0.06em] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25)]">
      {/* Scissors: blades up, handles down */}
      <svg viewBox="0 0 16 16" className="size-[14px]" fill="none" aria-hidden="true">
        <path
          d="M5.6 10.3 11.6 1.8M10.4 10.3 4.4 1.8"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <circle cx="4.6" cy="12.3" r="2.2" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="11.4" cy="12.3" r="2.2" stroke="currentColor" strokeWidth="1.6" />
      </svg>
      <span className={word}>CLIP</span>
    </span>
  ) : (
    <span className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-[7px] bg-[color-mix(in_oklab,var(--color-live)_82%,black)] px-2.5 text-[12px] font-extrabold tracking-[0.06em] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25)]">
      <span className="relative flex size-2" aria-hidden="true">
        <span className="absolute inset-0 animate-ping rounded-full bg-white/70 motion-reduce:animate-none" />
        <span className="relative size-2 rounded-full bg-white" />
      </span>
      <span className={word}>LIVE</span>
    </span>
  );
}

/**
 * A number whose digits roll to the new value (like an odometer) when it changes. Each digit
 * is a 0-9 strip that slides; screen readers get the plain number.
 */
function RollingNumber({ value }: { value: number }) {
  const digits = String(value).split("");
  return (
    <span className="relative inline-flex tabular-nums">
      <span className="sr-only">{value}</span>
      {digits.map((d, i) => (
        <span
          key={digits.length - i}
          aria-hidden="true"
          className="relative inline-block h-[1em] overflow-hidden leading-none"
        >
          <span className="invisible">0</span>
          <span
            className="absolute inset-x-0 top-0 flex flex-col transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{
              transform: `translateY(-${Number(d) * 10}%)`,
              transitionDelay: `${(digits.length - 1 - i) * 60}ms`,
            }}
          >
            {"0123456789".split("").map((n) => (
              <span key={n} className="h-[1em] leading-none">
                {n}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}

/** A feature with its tag and, if it has one, a ⓘ that explains it (hover, tap or focus). */
function FeatureRow({ f }: { f: Feature }) {
  const id = useId();
  // The last word travels with the ⓘ, so the icon never wraps onto a line of its own.
  const cut = f.label.lastIndexOf(" ") + 1;
  return (
    <li className="relative flex items-start gap-3 text-[15px] text-white/90">
      <svg
        viewBox="0 0 20 20"
        className="mt-0.5 size-5 shrink-0 text-sky"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M4.5 10.5l3.5 3.5 7.5-8"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="leading-snug">
        {f.label.slice(0, cut)}
        <span className="whitespace-nowrap">
          {f.label.slice(cut)}
          {f.info && (
            <>
              <button
                type="button"
                aria-label={`About: ${f.label}`}
                aria-describedby={id}
                className="peer -my-1.5 ml-0.5 inline-flex size-7 items-center justify-center rounded-full align-middle text-white/40 hover:text-white focus-visible:text-white"
              >
                <svg viewBox="0 0 20 20" className="size-4" fill="none" aria-hidden="true">
                  <circle cx="10" cy="10" r="7.25" stroke="currentColor" strokeWidth="1.5" />
                  <path
                    d="M10 9v4.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <circle cx="10" cy="6.4" r="1" fill="currentColor" />
                </svg>
              </button>
              <span
                id={id}
                role="tooltip"
                className="pointer-events-none invisible absolute bottom-full left-8 z-10 mb-2 w-max max-w-[17rem] translate-y-1 rounded-[10px] bg-white px-3 py-2 text-[13px] leading-snug whitespace-normal text-midnight opacity-0 shadow-[0_12px_30px_-10px_rgb(1_8_43/0.6)] transition duration-150 peer-hover:visible peer-hover:translate-y-0 peer-hover:opacity-100 peer-focus:visible peer-focus:translate-y-0 peer-focus:opacity-100"
              >
                {f.info}
              </span>
            </>
          )}
        </span>
        {f.tag && (
          <span className="ml-1.5 inline-block rounded-[5px] bg-sky/15 px-1.5 py-1 align-[1px] text-[11px] leading-none font-bold tracking-[0.04em] whitespace-nowrap text-sky uppercase">
            {f.tag}
          </span>
        )}
      </span>
    </li>
  );
}
