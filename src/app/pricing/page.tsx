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
    <PricingShell compact>
      <h1 className="hidden text-center text-[clamp(1.9rem,4vw,3.25rem)] leading-[1] font-medium tracking-[-0.045em] text-balance text-fg sm:block [@media(max-height:740px)]:sm:hidden [@media(max-height:820px)]:text-[2.4rem]">
        One plan, <span className="text-fg-muted">unlimited clips.</span>
      </h1>
      <div className="sm:mt-6 [@media(max-height:820px)]:mt-4">
        <PlanCard
          lead="clipper"
          ctaHref={clipperCheckoutUrl || site.signupUrl}
          ctaLabel="Start clipping now"
        />
      </div>

      {/* The free tier: same title style as the plan, in a light card */}
      <section
        aria-labelledby="free-plan"
        className="mx-auto mt-3 flex w-full max-w-[72rem] items-center justify-between gap-4 rounded-[20px] border border-border bg-bg px-5 py-3 shadow-[0_1px_2px_rgb(1_8_43/0.05),0_12px_30px_-20px_rgb(1_8_43/0.35)] sm:px-8 sm:py-5"
      >
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2
              id="free-plan"
              className="text-[clamp(1.5rem,3vw,2.25rem)] leading-none font-extrabold tracking-[-0.02em] text-fg uppercase"
            >
              Free
            </h2>
            <span className="rounded-[6px] bg-sky px-2 py-1 text-[13px] leading-none font-extrabold text-midnight uppercase italic">
              $0 forever
            </span>
          </div>
          <p className="mt-2 text-[14px] leading-snug text-fg-muted sm:text-[15px]">
            {CLIPPER_PRICING.free.streamers} streamers, {CLIPPER_PRICING.free.clips} clips.
            <span className="hidden sm:inline"> Try it before you pay.</span>
          </p>
        </div>
        <Button
          href={site.signupUrl}
          variant="dark"
          className="h-11 shrink-0 px-5 text-[15px] sm:h-[3.25rem] sm:px-7 sm:text-[17px]"
        >
          Start free
        </Button>
      </section>
    </PricingShell>
  );
}
