import Image from "next/image";
import { streamers } from "@/lib/streamers";

/*
 * The biggest moments on stream, clipped as they happen: a spotlight on the event of the
 * moment (as in the portal's GTA VI spotlight), then the other events Clippable covers.
 * TODO(client): confirm event names and artwork rights (GTA VI key art, Brand Risk, Streamer University).
 */
const SPOTLIGHT_FACES = ["kaicenat", "n3on", "lacy", "plaqueboymax", "ishowspeed"]
  .map((id) => streamers.find((s) => s.id === id))
  .filter((s) => s !== undefined);

const EVENTS = [
  {
    id: "brandrisk",
    tag: "Boxing",
    title: "Brand Risk",
    body: "Every round, every reaction from the fight night, clipped live.",
    image: "/media/hero-n3on-poster.webp",
    position: "object-[60%_50%]",
  },
  {
    id: "streameruniversity",
    tag: "Event",
    title: "Streamer University",
    body: "The biggest names in one building, and every moment caught as it happens.",
    image: "/media/streamers/kaicenat-photo.webp",
    position: "object-[50%_30%]",
  },
];

const LiveTag = ({ children }: { children: React.ReactNode }) => (
  <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[12px] font-semibold tracking-[0.04em] text-white uppercase ring-1 ring-white/25 backdrop-blur-md">
    <span className="size-1.5 animate-live rounded-full bg-live" aria-hidden="true" />
    {children}
  </span>
);

export function EventsSection() {
  return (
    <section
      id="events"
      aria-labelledby="events-title"
      className="scroll-mt-16 bg-bg py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
        <h2
          id="events-title"
          className="mx-auto text-center text-[clamp(2.25rem,5vw,4.5rem)] leading-[0.98] font-medium tracking-[-0.045em] text-balance text-fg"
        >
          <span className="block text-fg-muted">Every big moment, clipped.</span>
          Don&rsquo;t miss the most hyped events.
        </h2>

        {/* Spotlight */}
        <article className="relative isolate mt-12 overflow-hidden rounded-[20px] bg-midnight text-white sm:mt-16 sm:rounded-[28px]">
          <Image
            src="/media/events/gta6-spotlight.webp"
            alt=""
            fill
            sizes="(min-width: 1360px) 1312px, 100vw"
            className="-z-10 object-cover object-[50%_42%]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(1_8_43/0.92)_0%,rgb(1_8_43/0.7)_38%,rgb(1_8_43/0.05)_72%),linear-gradient(0deg,rgb(1_8_43/0.6),transparent_45%)]"
          />
          <div className="flex min-h-[26rem] flex-col justify-end p-7 sm:min-h-[30rem] sm:p-12 lg:max-w-[52%] lg:p-14">
            <LiveTag>In the spotlight</LiveTag>
            <h3 className="mt-5 text-[clamp(3rem,7vw,6rem)] leading-[0.9] font-black tracking-[-0.04em] uppercase italic">
              GTA VI
            </h3>
            <p className="mt-4 max-w-[34ch] text-lg text-pretty text-white/85">
              Find every GTA VI clip from your favorite streamers, in real time.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <span className="flex shrink-0 -space-x-2">
                {SPOTLIGHT_FACES.map((s) => (
                  <Image
                    key={s.id}
                    src={s.avatar}
                    alt=""
                    width={36}
                    height={36}
                    className="size-9 rounded-full object-cover ring-2 ring-midnight"
                  />
                ))}
              </span>
              <span className="text-sm text-white/80">
                {SPOTLIGHT_FACES.map((s) => s.name)
                  .slice(0, 3)
                  .join(", ")}{" "}
                and more, clipped live
              </span>
            </div>
          </div>
        </article>

        {/* More events */}
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {EVENTS.map((e) => (
            <article
              key={e.id}
              className="relative isolate flex min-h-[20rem] flex-col justify-end overflow-hidden rounded-[20px] bg-midnight p-7 text-white sm:min-h-[24rem] sm:rounded-[24px] sm:p-9"
            >
              <Image
                src={e.image}
                alt=""
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className={`-z-10 object-cover ${e.position}`}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgb(1_8_43/0.9)_0%,rgb(1_8_43/0.35)_55%,transparent)]"
              />
              <LiveTag>{e.tag}</LiveTag>
              <h3 className="mt-4 text-[clamp(1.75rem,3vw,2.5rem)] leading-none font-medium tracking-[-0.035em]">
                {e.title}
              </h3>
              <p className="mt-2 max-w-[38ch] text-[15px] text-pretty text-white/80">{e.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
