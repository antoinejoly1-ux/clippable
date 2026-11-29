import { ExpandingCards } from "@/components/cards/expanding-cards";
import { ClipVisual, PostVisual, SetupVisual } from "@/components/steps/step-visuals";

export function StepsSection() {
  return (
    <section
      id="steps"
      data-pause-offscreen
      aria-labelledby="steps-title"
      className="scroll-mt-16 bg-bg py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-3 sm:px-6">
        <h2
          id="steps-title"
          className="text-center text-[clamp(2.25rem,5vw,4.5rem)] leading-[0.98] font-medium tracking-[-0.045em] text-balance text-fg"
        >
          Set it up once. <br />
          <span className="text-fg-muted">Clippable does the rest.</span>
        </h2>
        <div className="mt-12 sm:mt-16">
          <ExpandingCards
            sky
            label="How Clippable works, in three steps"
            cards={[
              {
                index: "01",
                title: "Set up",
                visual: <SetupVisual />,
                heading: "Pick your streamers, start receiving clips",
                body: "Follow your favorite streamers and begin receiving ready-to-post clips, live notifications and new clip alerts.",
              },
              {
                index: "02",
                title: "Get clips",
                visual: <ClipVisual />,
                heading: "Clipped the second it happens",
                body: "Clippable watches every stream live, then cuts, captions and scores the best moments for you, ready to download or take to our editor to create the perfect clip.",
              },
              {
                index: "03",
                title: "Post and earn",
                visual: <PostVisual />,
                heading: "Post everywhere, get paid",
                body: "Download clips for TikTok, Reels, X and Shorts, and earn per 1,000 views on streamer campaigns.",
              },
            ]}
          />
        </div>
      </div>
    </section>
  );
}
