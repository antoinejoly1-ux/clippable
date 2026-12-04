import Image from "next/image";
import { CampaignFan } from "@/components/audience/campaign-fan";
import { Button } from "@/components/button";
import { EarningsCard } from "@/components/audience/earnings-card";
import { site } from "@/lib/site";

/*
 * Clipping campaigns: one premium blue banner. Left, the pitch and a live count; right, a
 * fan of campaign posters hanging off the banner's edge, spreading on hover.
 * TODO(client): real campaign names, counts and rates; confirm GTA VI key art licensing.
 */
const AVAILABLE = 12;

const campaigns = [
  {
    id: "gta",
    title: "GTA VI",
    tag: "Game launch",
    cpm: "$0.50", // TODO(client): real rate
    views: "4.8M",

    image: "/media/campaigns-gta6.webp",
  },
  {
    id: "kaicenat",
    title: "Kai Cenat",
    tag: "Streamer",
    cpm: "$0.40",
    views: "2.1M",
    image: "/media/streamers/kaicenat-campaign-v3.webp",
  },
  {
    id: "n3on",
    title: "N3on",
    tag: "Streamer",
    cpm: "$0.40",
    views: "1.3M",
    image: "/media/streamers/n3on-campaign-v3.webp",
  },
] as const;

export function AudienceSection() {
  return (
    <section
      id="campaigns"
      aria-labelledby="campaigns-title"
      className="scroll-mt-20 bg-bg py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <h2
          id="campaigns-title"
          className="text-center text-[clamp(2.9rem,5.5vw,4.5rem)] leading-[0.98] font-medium tracking-[-0.045em] text-balance text-fg"
        >
          <span className="block text-fg-muted">Clipping campaigns.</span>
          Pick one, get paid.
        </h2>

        <div className="campaign-card edge relative isolate mt-12 overflow-hidden rounded-[20px] text-white sm:mt-16 sm:rounded-[28px]">
          <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 -z-10" />
          <div aria-hidden="true" className="night-lift -z-10" />

          {/* Pitch */}
          <div className="relative z-10 flex flex-col p-8 sm:p-12 lg:max-w-[50%] lg:py-16 lg:pl-16">
            <p className="inline-flex w-fit items-center gap-2.5 rounded-full bg-white/12 py-2 pr-4 pl-3 text-base font-semibold ring-1 ring-white/25 backdrop-blur-md">
              <span className="relative flex size-2.5">
                <span className="absolute inset-0 animate-ping rounded-full bg-success opacity-75" />
                <span className="relative size-2.5 rounded-full bg-success shadow-[0_0_12px_rgb(18_161_80/0.9)]" />
              </span>
              <span>
                <span className="tabular-nums">{AVAILABLE}</span> campaigns live
              </span>
            </p>
            <h3 className="mt-7 max-w-[17ch] text-[clamp(2.2rem,3.6vw,3.25rem)] leading-[1] font-medium tracking-[-0.045em] text-balance">
              Get paid for every 1,000 views.
            </h3>
            <p className="mt-5 max-w-[34ch] text-lg text-balance text-white/90">
              Pick a streamer campaign. Post the clips and earn on every view.
            </p>
            <div className="mt-8">
              <Button href={site.signupUrl} variant="inverse" size="lg">
                Browse campaigns
              </Button>
            </div>
          </div>

          {/* Fan of posters, hanging off the right edge */}
          <CampaignFan className="campaign-fan relative h-[20rem] sm:h-[24rem] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[54%]">
            {campaigns.map((c, i) => (
              <div
                key={c.id}
                className="campaign-tile edge absolute h-full w-[12.5rem] overflow-hidden rounded-[20px] bg-midnight shadow-[0_40px_80px_-30px_rgb(0_0_0/0.75)] sm:w-[13.5rem] lg:w-[15.5rem]"
                style={{ "--i": i } as React.CSSProperties}
              >
                <Image
                  src={c.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 304px, (min-width: 640px) 240px, 200px"
                  className="object-cover"
                />
                {/* What it pays and how it's doing */}
                <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-white px-2.5 py-1 text-[12px] font-semibold text-midnight tabular-nums shadow-[0_4px_12px_-4px_rgb(0_0_0/0.5)]">
                    {c.cpm} <span className="font-medium text-fg-muted">/ 1K</span>
                  </span>
                  <span className="rounded-full bg-black/55 px-2 py-1 text-[11px] font-semibold text-white tabular-nums backdrop-blur">
                    ▶ {c.views}
                  </span>
                </div>
              </div>
            ))}
          </CampaignFan>
          {/* A clipper's week: money and views */}
          <EarningsCard className="absolute bottom-5 left-5 z-20 max-lg:origin-bottom-left max-lg:scale-[0.86] sm:bottom-8 sm:left-8 lg:right-[38%] lg:left-auto" />
          <ul className="sr-only">
            {campaigns.map((c) => (
              <li key={c.id}>
                {c.title} ({c.tag}): {c.cpm} per 1,000 views
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
