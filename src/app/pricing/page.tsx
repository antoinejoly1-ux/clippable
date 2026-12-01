import type { Metadata } from "next";
import { PlanCard } from "@/components/apply/plan-card";
import { PricingShell } from "@/components/apply/pricing-shell";
import { CLIPPER_FEATURES, clipperCheckoutUrl } from "@/lib/offer";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "One plan for clippers: unlimited clips from every whitelisted streamer, in real time, ready to post. Beta pricing while in beta.",
  alternates: { canonical: "/pricing" },
};

/* Pricing for clippers: one line, then the one plan. */
export default function PricingPage() {
  return (
    <PricingShell>
      <h1 className="text-center text-[clamp(2.4rem,5vw,4rem)] leading-[1] font-medium tracking-[-0.045em] text-balance text-fg">
        One plan, <span className="text-fg-muted">unlimited clips.</span>
      </h1>
      <div className="mt-8 sm:mt-10">
        <PlanCard
          groups={CLIPPER_FEATURES}
          tagline="For clippers who post every day."
          highlight={{
            title: "Every streamer, every clip",
            body: "No limits, no credits, nothing held back.",
          }}
          ctaHref={clipperCheckoutUrl || site.signupUrl}
          ctaLabel="Start clipping now"
        />
      </div>
    </PricingShell>
  );
}
