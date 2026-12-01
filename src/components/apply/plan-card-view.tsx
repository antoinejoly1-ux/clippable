"use client";

import { useId, useState } from "react";
import { Countdown } from "@/components/apply/applicant";
import { Button } from "@/components/button";
import type { BillingOption, Feature, FeatureGroup } from "@/lib/offer";

type Billing = "monthly" | "yearly";

/**
 * The plan card (see plan-card.tsx). Above it, a Monthly / Annual switch with the annual
 * discount. Inside a blue frame with a tab on top: on the left the plan name with its % off,
 * the headline perk, the price (regular struck through, beta price in blue), the button and
 * what you save; on the right the features in groups, each with an optional tag and a little
 * ⓘ explanation, plus the big events box. Stacks on phones.
 */
export function PlanCardView({
  name,
  tab,
  tagline,
  highlight,
  terms,
  endsAt,
  monthly,
  yearly,
  groups,
  events,
  ctaLabel,
  ctaHref,
}: {
  name: string;
  tab: string;
  tagline: string;
  highlight: { title: string; body: string };
  terms?: string;
  endsAt?: string;
  monthly: BillingOption;
  yearly: BillingOption;
  groups: FeatureGroup[];
  events: { name: string; note: string }[];
  ctaLabel: string;
  ctaHref: string;
}) {
  const [billing, setBilling] = useState<Billing>("yearly");
  const deal = billing === "yearly" ? yearly : monthly;
  const struck = deal.pctOff > 0;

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

        <div className="plan-inner grid gap-10 rounded-[23px] p-6 sm:p-9 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-12 lg:p-10">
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
            <p className="mt-2 text-[15px] text-white/60">{tagline}</p>

            <div className="mt-6 rounded-[14px] bg-white/[0.06] p-4 ring-1 ring-white/10">
              <p className="flex items-center gap-2.5 text-[16px] font-semibold">
                <svg
                  viewBox="0 0 20 20"
                  className="size-5 shrink-0 text-sky"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M11.3 1.5 3.8 11h5l-1.1 7.5L16.2 9h-5z" />
                </svg>
                {highlight.title}
              </p>
              <p className="mt-1 pl-[30px] text-[14px] text-white/60">{highlight.body}</p>
            </div>

            <div className="mt-8">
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
              <Button href={ctaHref} size="lg" className="mt-6 w-full justify-center">
                {ctaLabel}
              </Button>
              <p className="mt-3 text-center text-[14px] text-white/60">
                {billing === "yearly" && deal.saveVsMonthly ? (
                  <>
                    Save <span className="font-semibold text-white">${deal.saveVsMonthly}</span>{" "}
                    compared to monthly
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setBilling("yearly")}
                    className="underline decoration-white/30 underline-offset-4 hover:text-white"
                  >
                    Save {yearly.pctOff}% with annual billing
                  </button>
                )}
              </p>
            </div>
          </div>

          {/* Right: what's included, in two stacks so a tall group doesn't leave gaps */}
          <div className="grid gap-x-10 gap-y-8 border-white/10 sm:grid-cols-2 lg:border-l lg:pl-12">
            <div className="flex flex-col gap-8">
              {groups
                .filter((_, i) => i % 2 === 0)
                .map((g) => (
                  <Group key={g.title} g={g} />
                ))}
            </div>
            <div className="flex flex-col gap-8">
              {groups
                .filter((_, i) => i % 2 === 1)
                .map((g) => (
                  <Group key={g.title} g={g} />
                ))}
              {/* Big events */}
              <div className="rounded-[14px] bg-white/[0.06] p-4 ring-1 ring-white/10">
                <h3 className="flex items-center gap-2 text-[15px] font-semibold">
                  <span className="size-2 animate-pulse rounded-full bg-live" aria-hidden="true" />
                  Big events, clipped live
                </h3>
                <ul className="mt-3 flex flex-col gap-2.5">
                  {events.map((e) => (
                    <li key={e.name} className="flex items-center justify-between gap-3">
                      <span className="min-w-0">
                        <span className="block truncate text-[15px] text-white/90">{e.name}</span>
                        <span className="block truncate text-[13px] text-white/50">{e.note}</span>
                      </span>
                      <Tag>Live clips</Tag>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Group({ g }: { g: FeatureGroup }) {
  return (
    <div>
      <h3 className="text-[13px] font-semibold tracking-[0.08em] text-white/50 uppercase">
        {g.title}
      </h3>
      <ul className="mt-4 flex flex-col gap-3.5">
        {g.items.map((f) => (
          <FeatureRow key={f.label} f={f} />
        ))}
      </ul>
    </div>
  );
}

function Tag({ children }: { children: string }) {
  return (
    <span className="shrink-0 rounded-[5px] bg-sky/15 px-1.5 py-1 text-[11px] leading-none font-bold tracking-[0.04em] whitespace-nowrap text-sky uppercase">
      {children}
    </span>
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
        {f.tag && <Tag>{f.tag}</Tag>}
      </span>
    </li>
  );
}
