import { Button } from "@/components/button";
import { CtaReel } from "@/components/cta-reel";
import { site } from "@/lib/site";

export function FinalCta() {
  return (
    <section
      id="early-access"
      aria-labelledby="early-title"
      className="mx-auto max-w-[1200px] scroll-mt-4 bg-bg px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-24"
    >
      <div className="edge relative isolate flex h-[max(42svh,360px)] items-center justify-center overflow-hidden rounded-[20px] bg-midnight px-6 text-center text-white sm:rounded-[28px]">
        {/* Several clips, switching on their own (client) */}
        <CtaReel className="absolute inset-0 -z-10" />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgb(1_8_43/0.55),rgb(1_8_43/0.25)_70%)]"
        />
        <div className="flex flex-col items-center">
          <h2
            id="early-title"
            className="max-w-[14ch] text-[clamp(2.75rem,6.4vw,6rem)] leading-[0.95] font-medium tracking-[-0.045em] text-balance"
          >
            <span data-side="clipper">Start clipping in real time.</span>
            <span data-side="streamer">Get clipped while you&rsquo;re live.</span>
          </h2>
          <span data-side="clipper" className="mt-7 inline-block">
            <Button href={site.signupUrl} variant="inverse" size="lg">
              Create account
            </Button>
          </span>
          <span data-side="streamer" className="mt-7 inline-block">
            <Button href="#apply" variant="inverse" size="lg">
              Apply as a streamer
            </Button>
          </span>
        </div>
      </div>
    </section>
  );
}
