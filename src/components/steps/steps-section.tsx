import { ExpandingCards } from "@/components/cards/expanding-cards";
import { Button } from "@/components/button";
import { ClipVisual, PostVisual, SetupVisual } from "@/components/steps/step-visuals";
import { site } from "@/lib/site";

export function StepsSection() {
  return (
    <section
      id="steps"
      data-pause-offscreen
      aria-labelledby="steps-title"
      className="scroll-mt-16 bg-bg py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1200px] px-3 sm:px-6">
        <h2
          id="steps-title"
          className="text-center text-[clamp(2.9rem,5.5vw,4.5rem)] leading-[0.98] font-medium tracking-[-0.045em] text-balance text-fg"
        >
          Set it up once. <br />
          <span className="text-fg-muted">We do the rest.</span>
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
                heading: "Pick your streamers",
                body: "Get their clips and live alerts.",
              },
              {
                index: "02",
                title: "Get clips",
                visual: <ClipVisual />,
                heading: "Clipped the second it happens",
                body: "Cut, captioned and ready to post.",
              },
              {
                index: "03",
                title: "Post",
                visual: <PostVisual />,
                heading: "Post everywhere, get paid",
                body: "Earn on every 1,000 views.",
              },
            ]}
          />
        </div>
        <div className="mt-10 flex justify-center sm:mt-12">
          <Button href={site.signupUrl}>Start clipping now</Button>
        </div>
      </div>
    </section>
  );
}
