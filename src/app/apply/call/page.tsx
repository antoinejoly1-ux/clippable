import type { Metadata } from "next";
import { AppliedAs, BookingFrame } from "@/components/apply/applicant";
import { FunnelShell } from "@/components/apply/funnel-shell";
import { Button } from "@/components/button";
import { offer } from "@/lib/offer";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Book a call",
  description:
    "Bigger channels work with the Clippable team directly. Pick a time to talk about clipping your streams.",
  alternates: { canonical: "/apply/call" },
};

/* After applying (bigger channels): straight to the team's calendar. */
export default function CallPage() {
  return (
    <FunnelShell>
      <div className="mx-auto max-w-[40rem] text-center">
        <p className="text-sm font-medium text-royal">Application received</p>
        <h1 className="mt-3 text-[clamp(2.5rem,6vw,4.25rem)] leading-[0.98] font-medium tracking-[-0.045em] text-balance text-fg">
          <span className="block text-fg-muted">Let&rsquo;s talk.</span>
          Our team wants to meet you.
        </h1>
        <p className="mx-auto mt-5 max-w-[34rem] text-lg text-pretty text-fg-muted">
          Your channel is the kind we work with directly. Pick a time that suits you.
        </p>
        <AppliedAs />
      </div>
      <div className="mx-auto mt-12 max-w-[60rem]">
        {offer.bookingUrl ? (
          <BookingFrame url={offer.bookingUrl} />
        ) : (
          <div className="flex justify-center">
            <Button
              href={`mailto:${site.email}?subject=${encodeURIComponent("Streamer call request")}`}
            >
              Email the team to book
            </Button>
          </div>
        )}
      </div>
    </FunnelShell>
  );
}
