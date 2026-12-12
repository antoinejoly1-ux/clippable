import { PlanCardView } from "@/components/apply/plan-card-view";
import {
  CLIPPER_PRICING,
  FOR_CLIPPERS,
  FOR_STREAMERS,
  PLAN,
  clipperOptions,
  currentDeal,
  type PlanOption,
} from "@/lib/offer";

/**
 * The one plan, after Higgsfield's pricing card, made wide and on-brand. The server works out
 * the prices; the view (a client component, for the billing switch) draws them.
 * /pricing shows the clipper plans (Monthly / Quarterly / Yearly); /apply/plan the streamer
 * plan (Monthly / Annual, with the current promotion).
 */
export function PlanCard({
  lead,
  ctaLabel,
  ctaHref,
}: {
  /** Whose plan, and whose features come first. */
  lead: "clipper" | "streamer";
  ctaLabel: string;
  ctaHref: string;
}) {
  if (lead === "clipper") {
    return (
      <PlanCardView
        name={PLAN.name}
        tab={`${Math.round((1 - CLIPPER_PRICING.firstMonth / CLIPPER_PRICING.monthly) * 100)}% off your first month`}
        options={clipperOptions()}
        defaultId="yearly"
        audiences={[FOR_CLIPPERS, FOR_STREAMERS]}
        ctaLabel={ctaLabel}
        ctaHref={ctaHref}
      />
    );
  }

  const { promo, monthly, yearly } = currentDeal();
  const saves = yearly.saveVsMonthly ?? 0;
  const options: PlanOption[] = [
    {
      id: "monthly",
      label: "Monthly",
      price: monthly.price,
      was: monthly.was,
      pctOff: monthly.pctOff,
      billed: "Billed monthly. Cancel anytime.",
      upsell: { to: "yearly", text: [`Save $${saves}`, "with annual billing"] },
    },
    {
      id: "yearly",
      label: "Annual",
      chip: yearly.pctOff > monthly.pctOff ? `-${yearly.pctOff}%` : undefined,
      price: yearly.price,
      was: yearly.was,
      pctOff: yearly.pctOff,
      billed: `Billed $${(yearly.total ?? 0).toLocaleString("en-US")} yearly.`,
      save: [`Save $${saves}`, "compared to monthly"],
    },
  ];
  return (
    <PlanCardView
      name={PLAN.name}
      tab={promo ? promo.tab : "One plan"}
      terms={promo?.terms}
      endsAt={promo?.endsAt}
      options={options}
      defaultId="yearly"
      audiences={[FOR_STREAMERS, FOR_CLIPPERS]}
      ctaLabel={ctaLabel}
      ctaHref={ctaHref}
    />
  );
}
