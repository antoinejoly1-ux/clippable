import { PlanCardView } from "@/components/apply/plan-card-view";
import { BIG_EVENTS, FOR_CLIPPERS, FOR_STREAMERS, PLAN, currentDeal } from "@/lib/offer";

/**
 * The one plan, after Higgsfield's pricing card, made wide and on-brand. The server works out
 * the deal; the view (a client component, for the Monthly / Annual toggle) draws it.
 * Shared by /pricing (clippers first) and /apply/plan (streamers first).
 */
export function PlanCard({
  lead,
  ctaLabel,
  ctaHref,
}: {
  /** Whose features come first. */
  lead: "clipper" | "streamer";
  ctaLabel: string;
  ctaHref: string;
}) {
  const { promo, monthly, yearly } = currentDeal();
  return (
    <PlanCardView
      name={PLAN.name}
      tab={promo ? promo.tab : "One plan"}
      terms={promo?.terms}
      endsAt={promo?.endsAt}
      monthly={monthly}
      yearly={yearly}
      audiences={lead === "clipper" ? [FOR_CLIPPERS, FOR_STREAMERS] : [FOR_STREAMERS, FOR_CLIPPERS]}
      events={BIG_EVENTS}
      ctaLabel={ctaLabel}
      ctaHref={ctaHref}
    />
  );
}
