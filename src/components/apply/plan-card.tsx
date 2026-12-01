import { Countdown } from "@/components/apply/applicant";
import { Button } from "@/components/button";
import { PLAN, currentDeal } from "@/lib/offer";

/**
 * The one plan (after Higgsfield's offer card, made wide and on-brand): a blue frame with a
 * tab on top ("Beta price"), a midnight card inside. Left: the plan, what it unlocks, the
 * price (the regular price struck through, the beta price in blue) and the button. Right:
 * everything included. Stacks on phones. Shared by /pricing and /apply/plan.
 */
export function PlanCard({
  features,
  highlight,
  ctaLabel,
  ctaHref,
}: {
  features: string[];
  /** The one-line promise in the highlighted row, e.g. "Every streamer, every clip". */
  highlight: { title: string; body: string };
  ctaLabel: string;
  ctaHref: string;
}) {
  const { promo, price } = currentDeal();
  return (
    <section
      aria-labelledby="plan-name"
      className="plan-frame mx-auto w-full max-w-[64rem] rounded-[28px] p-[5px] text-white"
    >
      {/* The tab */}
      <p className="flex items-center justify-center gap-2 py-2.5 text-[15px] font-semibold">
        <svg viewBox="0 0 20 20" className="size-[18px]" fill="currentColor" aria-hidden="true">
          <path d="M5.2 3h9.6l3.7 4.6L10 17.5 1.5 7.6zm1 1.6L3.9 7.3h3.2zm7.6 0-.9 2.7h3.2zM8.4 4.6 7.6 7.3h4.8l-.8-2.7zm-1 4.3 2.6 6 2.6-6z" />
        </svg>
        {promo ? "Beta price" : "One plan"}
      </p>

      <div className="plan-inner grid gap-8 rounded-[23px] p-7 sm:p-9 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:gap-12 md:p-11">
        {/* Left: the plan and the price */}
        <div className="flex flex-col">
          <span className="flex size-14 items-center justify-center rounded-[16px] bg-[linear-gradient(160deg,#4a8bff,var(--color-royal))] shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_10px_24px_-10px_rgb(32_79_206/0.9)]">
            <svg viewBox="0 0 24 24" className="size-7" fill="none" aria-hidden="true">
              <path
                d="M8 4.5h8a3.5 3.5 0 0 1 3.5 3.5v8a3.5 3.5 0 0 1-3.5 3.5H8A3.5 3.5 0 0 1 4.5 16V8A3.5 3.5 0 0 1 8 4.5Z"
                stroke="white"
                strokeWidth="1.8"
              />
              <path d="m10.5 9 4.5 3-4.5 3z" fill="white" />
            </svg>
          </span>
          <h2
            id="plan-name"
            className="mt-6 text-[clamp(2rem,3.4vw,2.75rem)] leading-none font-semibold tracking-[-0.04em]"
          >
            {PLAN.name}
          </h2>

          <div className="mt-6 flex items-center gap-4 rounded-[18px] bg-white/[0.06] px-5 py-4 ring-1 ring-white/10">
            <svg
              viewBox="0 0 24 24"
              className="size-7 shrink-0 text-sky"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 2.5a4.5 4.5 0 0 0-4.5 4.5v2.5h-1A2.5 2.5 0 0 0 4 12v7a2.5 2.5 0 0 0 2.5 2.5h11A2.5 2.5 0 0 0 20 19v-7a2.5 2.5 0 0 0-2.5-2.5H9.5V7a2.5 2.5 0 0 1 4.9-.7 1 1 0 1 0 1.9-.6A4.5 4.5 0 0 0 12 2.5Zm0 11a1.5 1.5 0 0 1 .8 2.8V18a.8.8 0 0 1-1.6 0v-1.7a1.5 1.5 0 0 1 .8-2.8Z" />
            </svg>
            <span>
              <span className="block text-[16px] font-semibold">{highlight.title}</span>
              <span className="block text-[15px] text-white/60">{highlight.body}</span>
            </span>
          </div>

          <div className="mt-auto pt-9">
            <p className="flex flex-wrap items-end gap-x-3 gap-y-1">
              {promo && (
                <s className="text-[2rem] leading-none font-medium text-white/45 decoration-white/70 decoration-2">
                  ${PLAN.regularPrice}
                </s>
              )}
              <span className="text-[3.5rem] leading-[0.85] font-semibold tracking-[-0.04em] text-sky">
                ${price}
              </span>
              <span className="pb-1 text-[16px] text-white/55">/ {PLAN.period}</span>
            </p>
            {promo && <p className="mt-3 text-[14px] text-white/60">{promo.terms}</p>}
            {promo?.endsAt && <Countdown until={promo.endsAt} />}
            <Button href={ctaHref} size="lg" className="mt-6 w-full justify-center">
              {ctaLabel}
            </Button>
          </div>
        </div>

        {/* Right: everything included */}
        <div className="flex flex-col border-white/10 md:border-l md:pl-12">
          <p className="text-[13px] font-medium tracking-[0.08em] text-white/50 uppercase">
            Everything included
          </p>
          <ul className="mt-5 flex flex-col gap-4 text-[16px] text-white/90">
            {features.map((f) => (
              <li key={f} className="flex gap-3">
                <svg
                  viewBox="0 0 20 20"
                  className="mt-0.5 size-5 shrink-0 text-sky"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4.5 10.5l3.5 3.5 7.5-8"
                    stroke="currentColor"
                    strokeWidth="2"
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
