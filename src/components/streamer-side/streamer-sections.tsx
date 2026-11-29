import Image from "next/image";
import { PlatformIcon, platforms } from "@/components/platform-icons";
import { ApplyForm } from "@/components/streamer-side/apply-form";
import { streamers } from "@/lib/streamers";

/*
 * The streamer side of the homepage (shown when "Streamer" is picked): lighter than the clipper
 * page. Get whitelisted, the bot clips every stream live, clippers get the clips; the pain it
 * removes; discovery on the For You feed; then the application.
 * TODO(client): confirm wording on whitelisting and campaign linking before launch.
 */

const byId = (id: string) => streamers.find((s) => s.id === id)!;

const STEPS = [
  {
    n: "01",
    title: "Apply",
    body: "Tell us about your channel and connect Kick or Twitch. It takes a minute.",
  },
  {
    n: "02",
    title: "Get whitelisted",
    body: "Once you're in, our bot watches every stream and clips your best moments the second they happen.",
  },
  {
    n: "03",
    title: "Clippers post",
    body: "Your clippers get ready-to-post clips in real time. Link your existing campaign, on Kick or Content Rewards, and they submit straight from Clippable.",
  },
];

const BEFORE = [
  "Clips go up hours after the stream ends",
  "You scrub through the whole VOD to find the moments",
  "The moment has moved on by the time it's posted",
];
const AFTER = [
  "Clips land while you're still live",
  "End the stream and every moment is already captured",
  "A friend or clipper posts mid-stream, while it's trending",
];

const FEED = ["rakai", "cuffem", "bendadonnn"].map(byId);

const Tick = () => (
  <svg viewBox="0 0 16 16" className="mt-1 size-4 shrink-0" fill="none" aria-hidden="true">
    <path
      d="m3.5 8.5 3 3 6-7"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
const Cross = () => (
  <svg viewBox="0 0 16 16" className="mt-1 size-4 shrink-0" fill="none" aria-hidden="true">
    <path d="m4.5 4.5 7 7m0-7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const heading =
  "text-center text-[clamp(2.25rem,5vw,4.5rem)] leading-[0.98] font-medium tracking-[-0.045em] text-balance text-fg";

export function StreamerSections() {
  const n3on = byId("n3on");
  return (
    <>
      {/* How it works */}
      <section
        id="streamer-how"
        aria-labelledby="streamer-how-title"
        className="scroll-mt-16 bg-bg py-24 sm:py-32"
      >
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <h2 id="streamer-how-title" className={heading}>
            <span className="block text-fg-muted">Built for streamers.</span>
            Get clipped while you&rsquo;re live.
          </h2>
          <ol className="mt-12 grid gap-3 sm:mt-16 md:grid-cols-3">
            {STEPS.map((s) => (
              <li
                key={s.n}
                className="relative isolate flex flex-col rounded-[var(--radius-card)] border border-border bg-bg-subtle p-7 md:min-h-[17rem]"
              >
                <div aria-hidden="true" className="night-lift -z-10" />
                <p className="text-[clamp(2.25rem,3.3vw,3.25rem)] leading-none font-medium tracking-[-0.045em] text-fg">
                  <span className="text-fg-subtle">{s.n}</span> {s.title}
                </p>
                <p className="mt-auto pt-6 text-[1.05rem] leading-relaxed text-pretty text-fg-muted md:pt-10">
                  {s.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* The pain it removes */}
      <section aria-labelledby="streamer-pain-title" className="bg-bg pb-24 sm:pb-32">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <h2 id="streamer-pain-title" className={heading}>
            <span className="block text-fg-muted">Stop rewatching your VODs.</span>
            Post moments while they&rsquo;re hot.
          </h2>
          <div className="mt-12 grid gap-3 sm:mt-16 md:grid-cols-2">
            <div className="relative isolate rounded-[var(--radius-card)] border border-border bg-bg-subtle p-7 sm:p-9">
              <div aria-hidden="true" className="night-lift -z-10" />
              <p className="text-sm font-medium tracking-[0.06em] text-fg-muted uppercase">
                Without Clippable
              </p>
              <ul className="mt-5 flex flex-col gap-4 text-lg text-fg-muted">
                {BEFORE.map((t) => (
                  <li key={t} className="flex gap-3">
                    <Cross />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="ui-light relative isolate overflow-hidden rounded-[var(--radius-card)] bg-[linear-gradient(160deg,#3f80ff_0%,#1f55e0_55%,var(--color-royal)_100%)] p-7 text-white shadow-[0_30px_60px_-30px_rgb(0_97_255/0.7)] sm:p-9">
              <p className="text-sm font-medium tracking-[0.06em] text-white/80 uppercase">
                With Clippable
              </p>
              <ul className="mt-5 flex flex-col gap-4 text-lg">
                {AFTER.map((t) => (
                  <li key={t} className="flex gap-3">
                    <Tick />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Discovery */}
      <section
        id="discovered"
        aria-labelledby="discovered-title"
        className="scroll-mt-16 bg-bg pb-24 sm:pb-32"
      >
        <div className="mx-auto grid max-w-[1160px] items-center gap-12 px-4 sm:px-6 md:grid-cols-2 md:gap-16">
          <div>
            <h2
              id="discovered-title"
              className="text-[clamp(2.25rem,4.4vw,4rem)] leading-[0.98] font-medium tracking-[-0.045em] text-balance text-fg"
            >
              <span className="block text-fg-muted">Not famous yet?</span>
              Get discovered on the For You feed.
            </h2>
            <p className="mt-6 max-w-[42ch] text-lg text-pretty text-fg-muted">
              Clippers scroll Clippable&rsquo;s For You feed to find who to clip next. Smaller
              streamers show up right next to the biggest names, so new clippers find you, and they
              already have your clips ready to post.
            </p>
          </div>
          {/* A phone on the For You feed */}
          <div aria-hidden="true" className="ui-light mx-auto w-[min(17rem,80vw)]">
            <div className="rounded-[2.4rem] border border-border bg-bg p-2.5 shadow-[0_40px_80px_-40px_rgb(1_8_43/0.55)]">
              <div className="overflow-hidden rounded-[1.9rem] bg-midnight">
                <div className="flex items-center justify-center gap-4 pt-4 pb-3 text-[13px] font-semibold text-white">
                  <span className="text-white/55">Following</span>
                  <span className="border-b-2 border-white pb-0.5">For You</span>
                </div>
                <ul className="grid grid-cols-2 gap-1.5 px-1.5 pb-1.5">
                  {[...FEED, n3on].map((s, i) => (
                    <li
                      key={s.id}
                      className="relative aspect-[9/16] overflow-hidden rounded-[10px] bg-white/10"
                    >
                      <Image
                        src={i % 2 ? s.photo : (s.photo2 ?? s.photo)}
                        alt=""
                        fill
                        sizes="130px"
                        className="object-cover"
                      />
                      <span className="absolute inset-x-0 bottom-0 flex items-center gap-1.5 bg-[linear-gradient(0deg,rgb(0_0_0/0.75),transparent)] p-2 pt-6 text-[11px] font-semibold text-white">
                        <Image
                          src={s.avatar}
                          alt=""
                          width={18}
                          height={18}
                          className="size-[18px] rounded-full object-cover"
                        />
                        {s.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured */}
      <section aria-label="Streamers on Clippable" className="bg-bg pb-24 sm:pb-32">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <figure className="relative isolate flex min-h-[22rem] flex-col justify-end overflow-hidden rounded-[20px] bg-midnight p-7 text-white sm:rounded-[28px] sm:p-12">
            <Image
              src="/media/hero-n3on-poster.webp"
              alt=""
              fill
              sizes="(min-width: 1360px) 1312px, 100vw"
              className="-z-10 object-cover object-[60%_40%]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(1_8_43/0.9),rgb(1_8_43/0.4)_60%,transparent),linear-gradient(0deg,rgb(1_8_43/0.6),transparent_50%)]"
            />
            <blockquote className="max-w-[22ch] text-[clamp(1.75rem,3.4vw,3rem)] leading-[1.05] font-medium tracking-[-0.035em]">
              Every stream clipped live, and handed straight to his clippers.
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

      {/* Apply */}
      <section
        id="apply"
        aria-labelledby="apply-title"
        className="scroll-mt-16 bg-bg pb-24 sm:pb-32"
      >
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <h2 id="apply-title" className={heading}>
            <span className="block text-fg-muted">Ready to get clipped?</span>
            Apply as a streamer.
          </h2>
          <p className="mx-auto mt-5 max-w-[46ch] text-center text-lg text-pretty text-fg-muted">
            Tell us about your channel. Bigger channels get a call with the team; everyone else is
            whitelisted as spots open.
          </p>
          <div className="mx-auto max-w-[44rem]">
            <ApplyForm />
          </div>
        </div>
      </section>
    </>
  );
}
