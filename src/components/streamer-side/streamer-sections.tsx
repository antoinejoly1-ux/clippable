import Image from "next/image";
import { ExpandingCards } from "@/components/cards/expanding-cards";
import { PlatformIcon, platforms } from "@/components/platform-icons";
import { ClipVisual } from "@/components/steps/step-visuals";
import { ApplyDialog } from "@/components/streamer-side/apply-dialog";
import { DiscoverSection } from "@/components/streamer-side/discover-variants";
import { EverywhereVisual, GoLiveVisual } from "@/components/streamer-side/streamer-visuals";
import { streamers } from "@/lib/streamers";

/*
 * The streamer side of the homepage (shown when "Streamer" is picked). Built like the clipper
 * page: few words, every point shown. Go live → we clip it → clippers post it everywhere,
 * then discovery and proof. Applying happens in an overlay (any "#apply" link opens it).
 */

const byId = (id: string) => streamers.find((s) => s.id === id)!;

const heading =
  "text-center text-[clamp(2.9rem,5.5vw,4.5rem)] leading-[0.98] font-medium tracking-[-0.045em] text-balance text-fg";

export function StreamerSections() {
  const n3on = byId("n3on");
  return (
    <>
      {/* How it works: three steps, each shown */}
      <section
        id="streamer-how"
        aria-labelledby="streamer-how-title"
        className="scroll-mt-16 bg-bg py-24 sm:py-32"
      >
        <div className="mx-auto max-w-[1200px] px-3 sm:px-6">
          <h2 id="streamer-how-title" className={heading}>
            Go live. <br />
            <span className="text-fg-muted">We handle the clips.</span>
          </h2>
          <div className="mt-12 sm:mt-16">
            <ExpandingCards
              sky
              label="How Clippable works for streamers, in three steps"
              cards={[
                {
                  index: "01",
                  title: "Go live",
                  visual: <GoLiveVisual />,
                  heading: "Stream as usual",
                  body: "Kick or Twitch. Nothing to install.",
                },
                {
                  index: "02",
                  title: "We clip it",
                  visual: <ClipVisual />,
                  heading: "Clipped as it happens",
                  body: "Every big moment, while you're live.",
                },
                {
                  index: "03",
                  title: "Go viral",
                  visual: <EverywhereVisual />,
                  heading: "Posted everywhere",
                  body: "On TikTok, Shorts, Reels and X.",
                },
              ]}
            />
          </div>
        </div>
      </section>

      <DiscoverSection />

      {/* Proof */}
      <section aria-label="Streamers on Clippable" className="bg-bg pb-24 sm:pb-32">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <figure className="relative isolate flex min-h-[22rem] flex-col justify-end overflow-hidden rounded-[20px] bg-midnight p-7 text-white sm:rounded-[28px] sm:p-12">
            <Image
              src="/media/hero-n3on-poster.webp"
              alt=""
              fill
              sizes="(min-width: 1200px) 1152px, 100vw"
              className="-z-10 object-cover object-[60%_40%]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(1_8_43/0.9),rgb(1_8_43/0.4)_60%,transparent),linear-gradient(0deg,rgb(1_8_43/0.6),transparent_50%)]"
            />
            <blockquote className="max-w-[18ch] text-[clamp(1.75rem,3.4vw,3rem)] leading-[1.05] font-medium tracking-[-0.035em]">
              Every stream, clipped live.
            </blockquote>
            <figcaption className="mt-6 flex items-center gap-3">
              <Image
                src={n3on.avatar}
                alt=""
                width={40}
                height={40}
                className="size-10 rounded-full object-cover ring-2 ring-white/30"
              />
              <span className="flex items-center gap-2 text-[15px] font-medium">
                {n3on.name}
                <span
                  className="flex size-4 items-center justify-center rounded-[4px]"
                  style={{ backgroundColor: platforms.kick.color }}
                >
                  <PlatformIcon platform="kick" className="size-3 text-black" />
                </span>
                <span className="text-white/70">on Clippable</span>
              </span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Preview: the application starts with the connect-your-channel simulation */}
      <ApplyDialog connectDemo />
    </>
  );
}
