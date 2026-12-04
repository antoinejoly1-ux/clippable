import type { Metadata } from "next";
import { PlanCard } from "@/components/apply/plan-card";
import { PricingShell } from "@/components/apply/pricing-shell";
import { clipperCheckoutUrl } from "@/lib/offer";
import { site, pageMeta } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMeta({
    title: "Pricing",
    description:
      "One plan for clippers: unlimited clips from every whitelisted streamer, in real time, ready to post. Beta pricing while in beta.",
    path: "/pricing",
  }),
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
          lead="clipper"
          ctaHref={clipperCheckoutUrl || site.signupUrl}
          ctaLabel="Start clipping now"
        />
      </div>
    </PricingShell>
  );
}
