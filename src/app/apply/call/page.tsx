import type { Metadata } from "next";
import { AppliedAs, BookingFrame } from "@/components/apply/applicant";
import { FunnelShell } from "@/components/apply/funnel-shell";
import { Button } from "@/components/button";
import { bookingUrl } from "@/lib/offer";
import { site, pageMeta } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMeta({
    title: "Book a call",
    description:
      "Bigger channels work with the Clippable team directly. Pick a time to talk about clipping your streams.",
    path: "/apply/call",
  }),
  // A step after applying: reachable from the form, not a search landing page.
  robots: { index: false, follow: true },
};

/* After applying (bigger channels): straight to the team's calendar. */
export default function CallPage() {
  return (
    <FunnelShell>
      <div className="mx-auto max-w-[44rem] text-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-[color-mix(in_oklab,var(--color-blue)_30%,var(--border))] bg-[color-mix(in_oklab,var(--color-blue)_7%,white)] px-3.5 py-1.5 text-[13px] font-medium text-royal">
          <span className="size-1.5 rounded-full bg-blue" />
          Partner channels
        </p>
        <h1 className="mt-5 text-[clamp(2.6rem,6.4vw,4.75rem)] leading-[0.96] font-medium tracking-[-0.05em] text-balance text-fg">
          <span className="block text-fg-muted">Big channel?</span>
          Let&rsquo;s talk, one on one.
        </h1>
        <p className="mx-auto mt-5 max-w-[34rem] text-lg text-pretty text-fg-muted">
          Channels your size work with our team directly. Pick a time that suits you.
        </p>
        <AppliedAs />
      </div>
      <div className="mx-auto mt-12 max-w-[60rem]">
        {bookingUrl ? (
          <BookingFrame url={bookingUrl} />
        ) : (
          <div className="flex justify-center">
            <Button
              href={`mailto:${site.email}?subject=${encodeURIComponent("Partner call request")}`}
            >
              Email the team to book
            </Button>
          </div>
        )}
      </div>
    </FunnelShell>
  );
}
