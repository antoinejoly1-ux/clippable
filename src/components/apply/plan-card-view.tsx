"use client";

import { useId, useState } from "react";
import { Countdown } from "@/components/apply/applicant";
import { Button } from "@/components/button";
import type { Audience, BillingOption, Feature } from "@/lib/offer";

type Billing = "monthly" | "yearly";

/**
 * The plan card (see plan-card.tsx). Above it, a Monthly / Annual switch with the annual
 * discount. Inside a blue frame with a tab on top: on the left the plan name with its % off,
 * the price (regular struck through, beta price in blue) and the button sitting on a tray that
 * says what annual saves; on the right what the plan does, side by side for clippers and for
 * streamers, each opened by one plain line, then the big events. Stacks on phones.
 */
export function PlanCardView({
  name,
  tab,
  terms,
  endsAt,
  monthly,
  yearly,
  audiences,
  events,
  ctaLabel,
  ctaHref,
}: {
  name: string;
  tab: string;
  terms?: string;
  endsAt?: string;
  monthly: BillingOption;
  yearly: BillingOption;
  audiences: Audience[];
  events: string[];
  ctaLabel: string;
  ctaHref: string;
}) {
  const [billing, setBilling] = useState<Billing>("yearly");
  const deal = billing === "yearly" ? yearly : monthly;
  const struck = deal.pctOff > 0;
  const annualSaves = yearly.saveVsMonthly ?? 0;

  return (
    <div className="mx-auto w-full max-w-[72rem]">
      {/* Monthly / Annual */}
      <div className="flex justify-center">
        <div
          role="group"
          aria-label="Billing"
          className="inline-flex rounded-[12px] bg-white p-1 shadow-[0_1px_2px_rgb(1_8_43/0.08),0_8px_24px_-12px_rgb(1_8_43/0.25)] ring-1 ring-border"
        >
          {(["monthly", "yearly"] as const).map((b) => (
            <button
              key={b}
              type="button"
              aria-pressed={billing === b}
              onClick={() => setBilling(b)}
              className={`flex h-10 items-center gap-2 rounded-[9px] px-5 text-[15px] font-semibold transition-colors ${
                billing === b ? "bg-midnight text-white" : "text-fg-muted hover:text-fg"
              }`}
            >
              {b === "monthly" ? "Monthly" : "Annual"}
              {b === "yearly" && yearly.pctOff > monthly.pctOff && (
                <span className="rounded-[6px] bg-sky px-1.5 py-0.5 text-[12px] leading-none font-bold text-midnight">
                  -{yearly.pctOff}%
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <section
        aria-labelledby="plan-name"
        className="plan-frame mt-6 rounded-[28px] p-[5px] text-white"
      >
        {/* The tab */}
        <p className="flex items-center justify-center gap-2 px-4 py-2.5 text-center text-[15px] font-semibold">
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

        <div className="plan-inner grid gap-10 rounded-[23px] p-6 sm:p-9 lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] lg:gap-10 lg:p-10">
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
                </span>
              )}
            </div>
            <p className="mt-2 text-[15px] text-white/60">
              Everything, for clippers and streamers. Nothing counted.
            </p>

            <div className="mt-8 lg:mt-auto lg:pt-10">
              <p className="flex flex-wrap items-end gap-x-3 gap-y-1">
                {struck && (
                  <s className="text-[1.75rem] leading-none font-semibold text-white/50 decoration-live decoration-[3px]">
                    <span className="sr-only">Regular price </span>${deal.was}
                  </s>
                )}
                <span className="text-[3.5rem] leading-[0.85] font-semibold tracking-[-0.04em] text-sky">
                  $<RollingNumber value={deal.price} />
                </span>
                <span className="pb-1 text-[16px] text-white/55">/ month</span>
              </p>
              <p className="mt-3 grid text-[14px] text-white/60">
                {(["yearly", "monthly"] as const).map((b) => (
                  <span
                    key={b}
                    aria-hidden={billing !== b}
                    className={`col-start-1 row-start-1 transition duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none ${
                      billing === b ? "opacity-100" : "translate-y-1 opacity-0"
                    }`}
                  >
                    {b === "yearly"
                      ? `Billed $${(yearly.total ?? 0).toLocaleString("en-US")} yearly.`
                      : "Billed monthly. Cancel anytime."}{" "}
                    {terms}
                  </span>
                ))}
              </p>
              {endsAt && <Countdown until={endsAt} />}

              {/* The button on its tray: what annual saves, like Higgsfield */}
              <div className="mt-6 rounded-[18px] bg-white/[0.06] ring-1 ring-white/10">
                <Button href={ctaHref} size="lg" className="w-full justify-center">
                  {ctaLabel}
                </Button>
                <p className="px-4 py-3.5 text-center text-[15px] text-white/50">
                  {billing === "yearly" ? (
                    <>
                      <span className="font-semibold text-white">Save ${annualSaves}</span> compared
                      to monthly
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setBilling("yearly")}
                      className="hover:text-white"
                    >
                      <span className="font-semibold text-white">Save ${annualSaves}</span> with
                      annual billing
                    </button>
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Right: what it does, for each side */}
          <div className="flex flex-col gap-8 border-white/10 lg:border-l lg:pl-10">
            <div className="grid gap-4 sm:grid-cols-2">
              {audiences.map((a) => (
                <AudienceColumn key={a.title} a={a} />
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[14px] bg-white/[0.06] px-4 py-3.5 ring-1 ring-white/10">
              <p className="flex items-center gap-2 text-[15px] font-semibold">
                <span className="size-2 animate-pulse rounded-full bg-live" aria-hidden="true" />
                Big events, clipped live
              </p>
              <ul className="flex flex-wrap gap-2">
                {events.map((e) => (
                  <li
                    key={e}
                    className="rounded-[8px] bg-white/[0.08] px-2.5 py-1.5 text-[13px] text-white/85"
                  >
                    {e}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/** One side of the plan, in its own box: a badge, its name and one line, then the list. */
function AudienceColumn({ a }: { a: Audience }) {
  const clipper = a.title.toLowerCase().includes("clipper");
  return (
    <div className="rounded-[16px] bg-white/[0.045] p-5 ring-1 ring-white/10">
      {clipper ? (
        <span className="inline-flex h-7 items-center gap-1.5 rounded-[7px] bg-royal px-2.5 text-[12px] font-extrabold tracking-[0.06em] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25)]">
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
          CLIP
        </span>
      ) : (
        <span className="inline-flex h-7 items-center gap-1.5 rounded-[7px] bg-[color-mix(in_oklab,var(--color-live)_82%,black)] px-2.5 text-[12px] font-extrabold tracking-[0.06em] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25)]">
          <span className="relative flex size-2" aria-hidden="true">
            <span className="absolute inset-0 animate-ping rounded-full bg-white/70 motion-reduce:animate-none" />
            <span className="relative size-2 rounded-full bg-white" />
          </span>
          LIVE
        </span>
      )}
      <h3 className="mt-3.5 text-[18px] font-semibold tracking-[-0.01em]">{a.title}</h3>
      <p className="mt-1 text-[14px] leading-snug text-white/60">{a.intro}</p>
      <ul className="mt-5 flex flex-col gap-3.5 border-t border-white/10 pt-5">
        {a.features.map((f) => (
          <FeatureRow key={f.label} f={f} />
        ))}
      </ul>
    </div>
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
