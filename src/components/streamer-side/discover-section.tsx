import { DiscoverOrbit } from "@/components/streamer-side/discover-orbit";

/*
 * Get discovered: once you're whitelisted, clippers find you in the app, right next to the
 * biggest names. Staging: shown as an orbit, you at the centre (main shows the bento).
 */
export function DiscoverSection() {
  return (
    <section
      id="discovered"
      data-pause-offscreen
      aria-labelledby="discovered-title"
      className="scroll-mt-16 overflow-x-clip bg-bg pb-24 sm:pb-32"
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

      <div className="mt-4 sm:mt-6">
        <DiscoverOrbit />
      </div>
    </section>
  );
}
