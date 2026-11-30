import { Button } from "@/components/button";
import { DiscoverBento } from "@/components/streamer-side/discover-bento";

/*
 * Get discovered: once you're whitelisted, clippers find you in the app, right next to the
 * biggest names. Shown as a bento of whitelisted streamers with your spot in the middle.
 */
export function DiscoverSection() {
  return (
    <section
      id="discovered"
      aria-labelledby="discovered-title"
      className="scroll-mt-16 bg-bg pb-24 sm:pb-32"
    >
      <div className="mx-auto max-w-6xl px-5 text-center sm:px-10">
        <h2
          id="discovered-title"
          className="mx-auto text-[clamp(2.9rem,5.5vw,4.5rem)] leading-[0.98] font-medium tracking-[-0.045em] text-balance text-fg"
        >
          <span className="block text-fg-muted">Let clippers find you.</span>
          Get discovered.
        </h2>
        <p className="mx-auto mt-5 max-w-[34rem] text-lg text-pretty text-fg-muted">
          Get whitelisted and clippers find you in the app, right next to the biggest names.
        </p>
      </div>

      <div className="mt-12 sm:mt-16">
        <DiscoverBento />
      </div>

      <div className="mt-10 flex justify-center sm:mt-12">
        <Button href="#apply">Get listed</Button>
      </div>
    </section>
  );
}
