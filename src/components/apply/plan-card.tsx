import { Countdown } from "@/components/apply/applicant";
import { Button } from "@/components/button";
import { PLAN, currentDeal } from "@/lib/offer";

/**
 * The one plan, as a card: name, price (with the promotion's saving), the button, and what's
 * included underneath. Shared by the clipper pricing page and the streamer plan page.
 */
export function PlanCard({
  features,
  ctaLabel,
  ctaHref,
}: {
  features: string[];
  ctaLabel: string;
  ctaHref: string;
}) {
  const { promo, price, savePct } = currentDeal();
  return (
    <section
      aria-labelledby="plan-name"
      className="plan-card relative mx-auto mt-12 max-w-[27rem] rounded-[20px] bg-bg p-2 sm:mt-14"
    >
      <div className="rounded-[14px] border border-border bg-bg p-6 sm:p-7">
        <div className="flex items-center justify-between">
          <h2 id="plan-name" className="text-[17px] font-semibold tracking-[-0.01em] text-fg">
            {PLAN.name}
          </h2>
          {promo && savePct > 0 && (
            <span className="rounded-full bg-royal px-2.5 py-1 text-[12px] font-semibold text-white">
              Save {savePct}%
            </span>
          )}
        </div>
        <p className="mt-5 flex items-end gap-2">
          <span className="text-[4rem] leading-[0.85] font-semibold tracking-[-0.05em] text-fg">
            ${price}
          </span>
          <span className="pb-1 text-[15px] text-fg-muted">/ {PLAN.period}</span>
          {promo && (
            <s className="ml-auto pb-1 text-[17px] text-fg-subtle decoration-[1.5px]">
              ${PLAN.regularPrice}
            </s>
          )}
        </p>
        {promo && <p className="mt-3 text-[14px] text-fg-muted">{promo.terms}</p>}
        {promo?.endsAt && <Countdown until={promo.endsAt} />}

        <Button href={ctaHref} className="mt-6 w-full justify-center">
          {ctaLabel}
        </Button>

        <div className="mt-7 border-t border-border pt-6">
          <p className="text-[13px] font-medium tracking-[0.02em] text-fg-muted">
            Everything included
          </p>
          <ul className="mt-4 flex flex-col gap-3 text-[15px] text-fg">
            {features.map((f) => (
              <li key={f} className="flex gap-3">
                <svg
                  viewBox="0 0 20 20"
                  className="mt-0.5 size-5 shrink-0 text-royal"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle cx="10" cy="10" r="9" fill="currentColor" opacity="0.1" />
                  <path
                    d="M6 10.5l2.6 2.5L14 7.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {f}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
