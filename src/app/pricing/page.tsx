import type { Metadata } from "next";
import { PlanCard } from "@/components/apply/plan-card";
import { PricingShell } from "@/components/apply/pricing-shell";
import { Button } from "@/components/button";
import { CLIPPER_PRICING, clipperCheckoutUrl } from "@/lib/offer";
import { site, pageMeta } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMeta({
    title: "Pricing",
    description:
      "Clippable for clippers: unlimited clips from every whitelisted streamer, in real time. Monthly, quarterly or yearly, up to 30% off, or start free.",
    path: "/pricing",
  }),
};

/* Pricing for clippers: one line, the plan with its three billing options, then the free tier. */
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

      {/* The free tier: a quiet row under the plan */}
      <section
        aria-labelledby="free-plan"
        className="mx-auto mt-5 flex w-full max-w-[72rem] flex-col gap-5 rounded-[var(--radius-card)] border border-border bg-bg p-6 shadow-[0_1px_2px_rgb(1_8_43/0.05)] sm:flex-row sm:items-center sm:justify-between sm:px-8"
      >
        <div>
          <h2 id="free-plan" className="text-[20px] font-semibold tracking-[-0.02em] text-fg">
            Free <span className="text-fg-muted">· $0, forever</span>
          </h2>
          <p className="mt-1.5 text-[15px] leading-snug text-fg-muted">
            Try it first: {CLIPPER_PRICING.free.streamers} streamers and{" "}
            {CLIPPER_PRICING.free.clips} clips. No For You feed and no editor.
          </p>
        </div>
        <Button href={site.signupUrl} variant="dark" className="shrink-0">
          Start free
        </Button>
      </section>
    </PricingShell>
  );
}
