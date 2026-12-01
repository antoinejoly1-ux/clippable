import { Button } from "@/components/button";
import { ExpandingCards } from "@/components/cards/expanding-cards";
import { ClipVisual } from "@/components/steps/step-visuals";
import { ApplyDialog } from "@/components/streamer-side/apply-dialog";
import { DiscoverSection } from "@/components/streamer-side/discover-variants";
import { EverywhereVisual, GoLiveVisual } from "@/components/streamer-side/streamer-visuals";

/*
 * The streamer side of the homepage (shown when "Streamer" is picked). Built like the clipper
 * page: few words, every point shown. Go live → we clip it → clippers post it everywhere,
 * then discovery. Applying happens in an overlay (any "#apply" link opens it).
 */

const heading =
  "text-center text-[clamp(2.9rem,5.5vw,4.5rem)] leading-[0.98] font-medium tracking-[-0.045em] text-balance text-fg";

export function StreamerSections() {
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
                  step: 1,
                  visual: <GoLiveVisual />,
                  heading: "Go live as usual",
                  body: "Stream as usual on Kick or Twitch.",
                },
                {
                  step: 2,
                  visual: <ClipVisual />,
                  heading: "Get clipped live",
                  body: "Our software cuts every big moment, live.",
                },
                {
                  step: 3,
                  visual: <EverywhereVisual />,
                  heading: "Go viral everywhere",
                  body: "Posted on TikTok, Shorts, Reels and X.",
                },
              ]}
            />
          </div>
          <div className="mt-10 flex justify-center sm:mt-12">
            <Button href="#apply">Apply as a streamer</Button>
          </div>
        </div>
      </section>

      <DiscoverSection />

      {/* Preview: the application starts with the connect-your-channel simulation */}
      <ApplyDialog connectDemo />
    </>
  );
}
