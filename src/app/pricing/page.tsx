import type { Metadata } from "next";
import { FunnelShell } from "@/components/apply/funnel-shell";
import { PlanCard } from "@/components/apply/plan-card";
import { CLIPPER_FEATURES, clipperCheckoutUrl, currentDeal } from "@/lib/offer";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "One plan for clippers: unlimited clips from every whitelisted streamer, in real time, ready to post. Founder pricing while in beta.",
  alternates: { canonical: "/pricing" },
};

/* Pricing for clippers: one plan, the current promotion, one button. */
export default function PricingPage() {
  const { promo, price } = currentDeal();
  return (
    <FunnelShell backHref="/?for=clipper">
      <div className="mx-auto max-w-[44rem] text-center">
        {promo && (
          <p className="inline-flex items-center gap-2 rounded-full border border-[color-mix(in_oklab,var(--color-blue)_30%,var(--border))] bg-[color-mix(in_oklab,var(--color-blue)_7%,white)] px-3.5 py-1.5 text-[13px] font-medium text-royal">
            <span className="size-1.5 rounded-full bg-blue" />
            {promo.badge}
          </p>
        )}
        <h1 className="mt-5 text-[clamp(2.6rem,6.4vw,4.75rem)] leading-[0.96] font-medium tracking-[-0.05em] text-balance text-fg">
          <span className="block text-fg-muted">One plan.</span>
          Unlimited clips.
        </h1>
        <p className="mx-auto mt-5 max-w-[34rem] text-lg text-pretty text-fg-muted">
          {promo
            ? `Clip every whitelisted streamer, as much as you want. You're early, so it's $${price} a month, locked in for good.`
            : `Clip every whitelisted streamer, as much as you want, for $${price} a month.`}
        </p>
      </div>
      <PlanCard
        features={CLIPPER_FEATURES}
        ctaHref={clipperCheckoutUrl || site.signupUrl}
        ctaLabel={promo ? "Claim founder pricing" : "Start clipping now"}
      />
    </FunnelShell>
  );
}
