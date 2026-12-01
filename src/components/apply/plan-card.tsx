import { PlanCardView } from "@/components/apply/plan-card-view";
import { BIG_EVENTS, PLAN, currentDeal, type FeatureGroup } from "@/lib/offer";

/**
 * The one plan, after Higgsfield's pricing card, made wide and on-brand. The server works out
 * the deal; the view (a client component, for the Monthly / Annual toggle) draws it.
 * Shared by /pricing (clippers) and /apply/plan (streamers).
 */
export function PlanCard(props: {
  groups: FeatureGroup[];
  /** One line under the plan name, e.g. "For clippers who post every day." */
  tagline: string;
  /** The headline perk in the highlighted box. */
  highlight: { title: string; body: string };
  ctaLabel: string;
  ctaHref: string;
}) {
  const { promo, monthly, yearly } = currentDeal();
  return (
    <PlanCardView
      {...props}
      name={PLAN.name}
      tab={promo ? promo.tab : "One plan"}
      terms={promo?.terms}
      endsAt={promo?.endsAt}
      monthly={monthly}
      yearly={yearly}
      events={BIG_EVENTS}
    />
  );
}
