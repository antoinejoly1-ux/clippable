import type { Metadata } from "next";
import { AppliedAs } from "@/components/apply/applicant";
import { FunnelShell } from "@/components/apply/funnel-shell";
import { Button } from "@/components/button";
import { offer } from "@/lib/offer";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Streamer plan",
  description:
    "Get whitelisted on Clippable: your streams clipped in real time and posted by clippers to TikTok, Shorts, Reels and X.",
  alternates: { canonical: "/apply/plan" },
};

/*
 * After applying (smaller channels): one plan, one button. Nothing to compare, nothing to
 * choose, so the decision is just yes. Price and checkout come from env vars (see offer.ts).
 */
export default function PlanPage() {
  const p = offer.plan;
  const checkout =
    p.checkoutUrl ||
    `mailto:${site.email}?subject=${encodeURIComponent("Streamer plan: checkout link")}`;
  return (
    <FunnelShell>
      <div className="mx-auto max-w-[40rem] text-center">
        <p className="text-sm font-medium text-royal">You&rsquo;re in</p>
        <h1 className="mt-3 text-[clamp(2.5rem,6vw,4.25rem)] leading-[0.98] font-medium tracking-[-0.045em] text-balance text-fg">
          <span className="block text-fg-muted">One step left.</span>
          Get clipped while you&rsquo;re live.
        </h1>
        <AppliedAs />
      </div>

      <section
        aria-labelledby="plan-title"
        className="relative mx-auto mt-12 max-w-[26rem] overflow-hidden rounded-[var(--radius-card)] border border-border bg-bg p-7 shadow-[0_40px_80px_-44px_rgb(1_8_43/0.55)] sm:mt-14 sm:p-8"
      >
        <div aria-hidden="true" className="steps-sky absolute inset-x-0 top-0 h-2" />
        <h2 id="plan-title" className="text-[15px] font-medium text-fg-muted">
          {p.name}
        </h2>
        <p className="mt-2 flex items-baseline gap-1.5">
          {p.price ? (
            <>
              <span className="text-[3rem] leading-none font-semibold tracking-[-0.04em] text-fg">
                {p.price}
              </span>
              <span className="text-fg-muted">/ {p.period}</span>
            </>
          ) : (
            <span className="text-2xl font-semibold tracking-[-0.03em] text-fg">
              One simple plan
            </span>
          )}
        </p>
        <ul className="mt-6 flex flex-col gap-3 text-left text-[15px] text-fg">
          {p.features.map((f) => (
            <li key={f} className="flex gap-3">
              <svg
                viewBox="0 0 20 20"
                className="mt-0.5 size-5 shrink-0 text-royal"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="10" cy="10" r="9" fill="currentColor" opacity="0.12" />
                <path
                  d="M6 10.5l2.6 2.5L14 7.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {f}
            </li>
          ))}
        </ul>
        <Button href={checkout} className="mt-8 w-full justify-center">
          {p.checkoutUrl ? "Continue to checkout" : "Get my checkout link"}
        </Button>
        <p className="mt-4 text-center text-[13px] text-fg-muted">
          Questions first?{" "}
          <a href={`mailto:${site.email}`} className="text-link underline">
            {site.email}
          </a>
        </p>
      </section>
    </FunnelShell>
  );
}
