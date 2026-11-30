import Image from "next/image";
import { Button } from "@/components/button";
import { FlowGradient } from "@/components/live/flow-gradient";
import { PlatformIcon, platforms } from "@/components/platform-icons";
import { streamers, type Streamer } from "@/lib/streamers";

/*
 * Get discovered: clippers only clip whitelisted streamers, so being on the list puts you in
 * front of all of them. Shown as the list itself: rows of whitelisted streamers drifting past
 * on the brand's flowing gradient, with an open spot in the middle for the visitor.
 */

// Three rows from the same list, each in its own order so no two rows line up.
const ROWS = [
  streamers,
  [...streamers.slice(5), ...streamers.slice(0, 5)].reverse(),
  [...streamers.slice(9), ...streamers.slice(0, 9)],
];

function Chip({ s }: { s: Streamer }) {
  return (
    <li className="flex h-14 shrink-0 items-center gap-3 rounded-[12px] border border-white/70 bg-white/90 pr-5 pl-2 shadow-[0_10px_24px_-16px_rgb(1_8_43/0.6)] backdrop-blur">
      <Image
        src={s.avatar}
        alt=""
        width={40}
        height={40}
        className="size-10 rounded-full object-cover"
      />
      <span className="text-[16px] font-semibold tracking-[-0.01em] whitespace-nowrap text-midnight">
        {s.name}
      </span>
      {s.platform && (
        <span
          className="flex size-5 items-center justify-center rounded-[5px]"
          style={{ backgroundColor: platforms[s.platform].color }}
        >
          <PlatformIcon
            platform={s.platform}
            className={`size-3.5 ${s.platform === "kick" ? "text-black" : "text-white"}`}
          />
        </span>
      )}
    </li>
  );
}

export function DiscoverWall() {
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
          <span className="block text-fg-muted">Not famous yet?</span>
          Get discovered.
        </h2>
        <p className="mx-auto mt-5 max-w-[34rem] text-lg text-pretty text-fg-muted">
          Clippers pick from our whitelisted streamers. Get on the list, and they clip and post you
          all day.
        </p>
      </div>

      <div className="mx-auto mt-12 max-w-[1360px] px-3 sm:mt-16 sm:px-6">
        <div className="relative isolate overflow-hidden rounded-[var(--radius-card)] border border-border bg-bg-subtle py-14 sm:py-20">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <div className="steps-sky absolute inset-0" />
            <FlowGradient className="absolute inset-0 size-full" />
            <div className="grain absolute inset-0" />
            <div className="night-lift" />
          </div>

          <p className="sr-only">
            Whitelisted streamers include {streamers.map((s) => s.name).join(", ")}.
          </p>
          <div aria-hidden="true" className="discover-wall relative flex flex-col gap-4">
            {ROWS.map((row, i) => (
              <div key={i} className="discover-row overflow-hidden">
                {/* Two copies back to back, so the loop has no seam */}
                <ul className={`discover-track flex w-max gap-4 discover-track-${i}`}>
                  {[...row, ...row].map((s, k) => (
                    <Chip key={`${s.id}-${k}`} s={s} />
                  ))}
                </ul>
              </div>
            ))}

            {/* The open spot: the visitor's name, waiting to join the list */}
            <div className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-center">
              <div className="discover-you flex h-16 items-center gap-3 rounded-[14px] bg-white pr-6 pl-2.5 shadow-[0_0_0_2px_var(--color-blue),0_18px_40px_-14px_rgb(1_8_43/0.7)]">
                <span className="flex size-11 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--color-blue)_14%,white)] text-[22px] leading-none font-medium text-royal">
                  +
                </span>
                <span className="text-[17px] font-semibold tracking-[-0.01em] whitespace-nowrap text-midnight">
                  You<span className="discover-caret">|</span>
                </span>
              </div>
            </div>
          </div>

          <div className="relative mt-12 flex justify-center sm:mt-14">
            <Button href="#apply" variant="inverse">
              Get on the list
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
