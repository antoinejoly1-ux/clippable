import type { Metadata } from "next";
import { AppliedAs } from "@/components/apply/applicant";
import { PlanCard } from "@/components/apply/plan-card";
import { PricingShell } from "@/components/apply/pricing-shell";
import { checkoutUrl } from "@/lib/offer";
import { site, pageMeta } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMeta({
    title: "Unlimited plan",
    description:
      "One plan for streamers: every stream clipped in real time and posted by clippers to TikTok, Shorts, Reels and X.",
    path: "/apply/plan",
  }),
  // A step after applying: reachable from the form, not a search landing page.
  robots: { index: false, follow: true },
};

/* After applying (smaller channels): one line, then the one plan. */
export default function PlanPage() {
  const checkout =
    checkoutUrl || `mailto:${site.email}?subject=${encodeURIComponent("Unlimited plan: checkout")}`;
  return (
    <PricingShell>
      <div className="text-center">
        <h1 className="text-[clamp(2.4rem,5vw,4rem)] leading-[1] font-medium tracking-[-0.045em] text-balance text-fg">
          One plan, <span className="text-fg-muted">every stream clipped.</span>
        </h1>
        <AppliedAs />
      </div>
      <div className="mt-8 sm:mt-10">
        <PlanCard lead="streamer" ctaHref={checkout} ctaLabel="Get Unlimited" />
      </div>
    </PricingShell>
  );
}
