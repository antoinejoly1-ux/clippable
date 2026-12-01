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

        <div className="plan-inner grid gap-10 rounded-[23px] p-6 sm:p-9 lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)] lg:gap-12 lg:p-10">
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
                <span
                  key={deal.pctOff}
                  className="price-swap rounded-[6px] bg-sky px-2 py-1 text-[13px] leading-none font-extrabold text-midnight uppercase italic"
                >
                  {deal.pctOff}% off
                </span>
              )}
            </div>
            <p className="mt-2 text-[15px] text-white/60">
              Everything, for clippers and streamers. Nothing counted.
            </p>

            <div className="mt-8 lg:mt-auto lg:pt-10">
              <p key={billing} className="price-swap flex flex-wrap items-end gap-x-3 gap-y-1">
                {struck && (
                  <s className="text-[1.75rem] leading-none font-semibold text-white/50 decoration-live decoration-[3px]">
                    <span className="sr-only">Regular price </span>${deal.was}
                  </s>
                )}
                <span className="text-[3.5rem] leading-[0.85] font-semibold tracking-[-0.04em] text-sky">
                  ${deal.price}
                </span>
                <span className="pb-1 text-[16px] text-white/55">/ month</span>
              </p>
              <p className="mt-3 text-[14px] text-white/60">
                {billing === "yearly"
                  ? `Billed $${(deal.total ?? 0).toLocaleString("en-US")} yearly.`
                  : "Billed monthly. Cancel anytime."}{" "}
                {terms}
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
          <div className="flex flex-col gap-8 border-white/10 lg:border-l lg:pl-12">
            <div className="grid gap-8 sm:grid-cols-2">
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

/** One side of the plan: its name and what it does in a line, then the list. */
function AudienceColumn({ a }: { a: Audience }) {
  const clipper = a.title.toLowerCase().includes("clipper");
  return (
    <div>
      <div className="flex items-start gap-3 rounded-[12px] bg-white/[0.06] p-3.5 ring-1 ring-white/10">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-[9px] bg-sky/15 text-sky">
          {clipper ? (
            /* Scissors */
            <svg viewBox="0 0 20 20" className="size-[18px]" fill="none" aria-hidden="true">
              <circle cx="5.5" cy="5.5" r="2.5" stroke="currentColor" strokeWidth="1.7" />
              <circle cx="5.5" cy="14.5" r="2.5" stroke="currentColor" strokeWidth="1.7" />
              <path
                d="M7.6 6.9 17 15M7.6 13.1 17 5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            /* Live broadcast */
            <svg viewBox="0 0 20 20" className="size-[18px]" fill="none" aria-hidden="true">
              <circle cx="10" cy="10" r="2" fill="currentColor" />
              <path
                d="M6.5 6.5a5 5 0 0 0 0 7M13.5 6.5a5 5 0 0 1 0 7M4 4a8.5 8.5 0 0 0 0 12M16 4a8.5 8.5 0 0 1 0 12"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          )}
        </span>
        <span>
          <span className="block text-[16px] font-semibold">{a.title}</span>
          <span className="block text-[14px] leading-snug text-white/60">{a.intro}</span>
        </span>
      </div>
      <ul className="mt-5 flex flex-col gap-3.5 px-1">
        {a.features.map((f) => (
          <FeatureRow key={f.label} f={f} />
        ))}
      </ul>
    </div>
  );
}

/** A feature with its tag and, if it has one, a ⓘ that explains it (hover, tap or focus). */
function FeatureRow({ f }: { f: Feature }) {
  const id = useId();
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
      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {f.label}
        {f.info && (
          <>
            <button
              type="button"
              aria-label={`About: ${f.label}`}
              aria-describedby={id}
              className="peer -m-1.5 flex size-7 items-center justify-center rounded-full text-white/40 hover:text-white focus-visible:text-white"
            >
              <svg viewBox="0 0 20 20" className="size-4" fill="none" aria-hidden="true">
                <circle cx="10" cy="10" r="7.25" stroke="currentColor" strokeWidth="1.5" />
                <path d="M10 9v4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                <circle cx="10" cy="6.4" r="1" fill="currentColor" />
              </svg>
            </button>
            <span
              id={id}
              role="tooltip"
              className="pointer-events-none invisible absolute bottom-full left-8 z-10 mb-2 max-w-[17rem] translate-y-1 rounded-[10px] bg-white px-3 py-2 text-[13px] leading-snug text-midnight opacity-0 shadow-[0_12px_30px_-10px_rgb(1_8_43/0.6)] transition duration-150 peer-hover:visible peer-hover:translate-y-0 peer-hover:opacity-100 peer-focus:visible peer-focus:translate-y-0 peer-focus:opacity-100"
            >
              {f.info}
            </span>
          </>
        )}
        {f.tag && (
          <span className="rounded-[5px] bg-sky/15 px-1.5 py-1 text-[11px] leading-none font-bold tracking-[0.04em] whitespace-nowrap text-sky uppercase">
            {f.tag}
          </span>
        )}
      </span>
    </li>
  );
}
