import type { Metadata } from "next";
import { AppliedAs, Countdown } from "@/components/apply/applicant";
import { FunnelShell } from "@/components/apply/funnel-shell";
import { Button } from "@/components/button";
import { PLAN, checkoutUrl, currentDeal } from "@/lib/offer";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Unlimited plan",
  description:
    "One plan for streamers: unlimited clips from every stream, clipped in real time and posted by clippers to TikTok, Shorts, Reels and X.",
  alternates: { canonical: "/apply/plan" },
};

/*
 * After applying (smaller channels): one plan, one button. The current promotion (founders
 * today, any event later) sets the badge, price and terms; see src/lib/offer.ts.
 */
export default function PlanPage() {
  const { promo, price, savePct } = currentDeal();
  const checkout =
    checkoutUrl || `mailto:${site.email}?subject=${encodeURIComponent("Unlimited plan: checkout")}`;
  return (
    <FunnelShell>
      <div className="mx-auto max-w-[44rem] text-center">
        {promo && (
          <p className="inline-flex items-center gap-2 rounded-full border border-[color-mix(in_oklab,var(--color-blue)_30%,var(--border))] bg-[color-mix(in_oklab,var(--color-blue)_7%,white)] px-3.5 py-1.5 text-[13px] font-medium text-royal">
            <span className="size-1.5 rounded-full bg-blue" />
            {promo.badge}
          </p>
        )}
        <h1 className="mt-5 text-[clamp(2.6rem,6.4vw,4.75rem)] leading-[0.96] font-medium tracking-[-0.05em] text-balance text-fg">
          <span className="block text-fg-muted">One plan.</span>
          Every stream, clipped.
        </h1>
        <p className="mx-auto mt-5 max-w-[34rem] text-lg text-pretty text-fg-muted">
          {promo
            ? `You're one of our first streamers, so you get founder pricing: $${price} a month, locked in for good.`
            : `Unlimited clips from every stream, for $${price} a month.`}
        </p>
        <AppliedAs />
      </div>

      <section
        aria-labelledby="plan-name"
        className="plan-card relative mx-auto mt-12 max-w-[27rem] rounded-[20px] bg-bg p-2 sm:mt-14"
      >
        <div className="rounded-[14px] border border-border bg-bg p-6 sm:p-7">
          <div className="flex items-center justify-between">
            <h2 id="plan-name" className="text-[17px] font-semibold tracking-[-0.01em] text-fg">
              {PLAN.name}
            </h2>
            {promo && savePct > 0 && (
              <span className="rounded-full bg-royal px-2.5 py-1 text-[12px] font-semibold text-white">
                Save {savePct}%
              </span>
            )}
          </div>
          <p className="mt-5 flex items-end gap-2">
            <span className="text-[4rem] leading-[0.85] font-semibold tracking-[-0.05em] text-fg">
              ${price}
            </span>
            <span className="pb-1 text-[15px] text-fg-muted">/ {PLAN.period}</span>
            {promo && (
              <s className="ml-auto pb-1 text-[17px] text-fg-subtle decoration-[1.5px]">
                ${PLAN.regularPrice}
              </s>
            )}
          </p>
          {promo && <p className="mt-3 text-[14px] text-fg-muted">{promo.terms}</p>}
          {promo?.endsAt && <Countdown until={promo.endsAt} />}

          <Button href={checkout} className="mt-6 w-full justify-center">
            {promo ? "Claim founder pricing" : "Get Unlimited"}
          </Button>

          <div className="mt-7 border-t border-border pt-6">
            <p className="text-[13px] font-medium tracking-[0.02em] text-fg-muted">
              Everything included
            </p>
            <ul className="mt-4 flex flex-col gap-3 text-[15px] text-fg">
              {PLAN.features.map((f) => (
                <li key={f} className="flex gap-3">
                  <svg
                    viewBox="0 0 20 20"
                    className="mt-0.5 size-5 shrink-0 text-royal"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle cx="10" cy="10" r="9" fill="currentColor" opacity="0.1" />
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
          </div>
        </div>
      </section>

      <p className="mt-8 text-center text-[14px] text-fg-muted">
        Questions first?{" "}
        <a href={`mailto:${site.email}`} className="text-link underline">
          {site.email}
        </a>
      </p>
    </FunnelShell>
  );
}
