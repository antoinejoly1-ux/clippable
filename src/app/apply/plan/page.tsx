import type { Metadata } from "next";
import { AppliedAs } from "@/components/apply/applicant";
import { FunnelShell } from "@/components/apply/funnel-shell";
import { PlanCard } from "@/components/apply/plan-card";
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
  const { promo, price } = currentDeal();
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

      <PlanCard
        features={PLAN.features}
        ctaHref={checkout}
        ctaLabel={promo ? "Claim founder pricing" : "Get Unlimited"}
      />

      <p className="mt-8 text-center text-[14px] text-fg-muted">
        Questions first?{" "}
        <a href={`mailto:${site.email}`} className="text-link underline">
          {site.email}
        </a>
      </p>
    </FunnelShell>
  );
}
