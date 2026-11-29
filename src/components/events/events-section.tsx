import Image from "next/image";
import { streamers } from "@/lib/streamers";

/*
 * Some of the hype events Clippable clips: portrait cards, like movie posters. Asked for by the
 * team (Discord feedback, "Don't miss out on the most hyped events", GTA VI spotlight as on the
 * portal). TODO(client): real poster art for Brand Risk and Streamer University (stand-ins
 * below), and confirm rights to the GTA VI key art.
 */
const face = (id: string) => streamers.find((s) => s.id === id)!;

const EVENTS = [
  {
    id: "gta6",
    tag: "In the spotlight",
    kicker: "Game launch",
    title: "GTA VI",
    line: "Every GTA VI clip from your favorite streamers.",
    image: "/media/campaigns-gta6.webp",
    position: "object-[50%_30%]",
    faces: ["kaicenat", "n3on", "lacy"],
  },
  {
    id: "brandrisk",
    tag: "Live event",
    kicker: "Boxing",
    title: "Brand Risk",
    line: "Every round and every reaction, clipped live.",
    image: "/media/hero-n3on-poster.webp", // stand-in until the real poster
    position: "object-[66%_50%]",
    faces: ["n3on", "clavicular", "cuffem"],
  },
  {
    id: "streameruniversity",
    tag: "Live event",
    kicker: "IRL",
    title: "Streamer University",
    line: "The biggest names in one building, clipped as it happens.",
    image: "/media/streamers/kaicenat-photo.webp", // stand-in until the real poster
    position: "object-[50%_25%]",
    faces: ["kaicenat", "ishowspeed", "plaqueboymax"],
  },
];

export function EventsSection() {
  return (
    <section
      id="events"
      aria-labelledby="events-title"
      className="scroll-mt-16 overflow-x-clip bg-bg py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
        <h2
          id="events-title"
          className="mx-auto text-center text-[clamp(2.25rem,5vw,4.5rem)] leading-[0.98] font-medium tracking-[-0.045em] text-balance text-fg"
        >
          <span className="block text-fg-muted">Don&rsquo;t miss a moment.</span>
          The most hyped events, clipped.
        </h2>

        {/* Posters: a row on desktop, a swipeable rail on phones */}
        <ul className="-mx-4 mt-12 flex snap-x snap-mandatory [scrollbar-width:none] gap-3 overflow-x-auto px-4 pb-2 sm:mt-16 md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
          {EVENTS.map((e) => (
            <li
              key={e.id}
              className="group/poster relative isolate aspect-[2/3] w-[76vw] max-w-[22rem] shrink-0 snap-center overflow-hidden rounded-[var(--radius-card)] bg-midnight text-white shadow-[0_40px_70px_-40px_rgb(1_8_43/0.7)] md:w-auto md:max-w-none"
            >
              <Image
                src={e.image}
                alt=""
                fill
                sizes="(min-width: 768px) 33vw, 76vw"
                className={`-z-10 object-cover ${e.position} transition-transform duration-700 ease-out-expo group-hover/poster:scale-[1.04]`}
              />
              {/* Poster grade: dark at the foot for the title, a touch at the head for the tag */}
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(1_8_43/0.55)_0%,transparent_22%,transparent_45%,rgb(1_8_43/0.92)_82%)]"
              />
              <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-[7px] bg-live px-2 py-1 text-[11px] font-semibold tracking-[0.06em] uppercase">
                <span className="size-1.5 animate-live rounded-full bg-white" aria-hidden="true" />
                {e.tag}
              </span>
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <p className="text-[12px] font-medium tracking-[0.18em] text-white/70 uppercase">
                  {e.kicker}
                </p>
                <h3 className="mt-1.5 text-[clamp(2.4rem,4.2vw,3.6rem)] leading-[0.88] font-black tracking-[-0.04em] text-balance uppercase italic">
                  {e.title}
                </h3>
                <p className="mt-3 max-w-[30ch] text-[14px] leading-snug text-pretty text-white/80">
                  {e.line}
                </p>
                <div className="mt-4 flex items-center gap-2.5 border-t border-white/15 pt-4">
                  <span className="flex -space-x-2">
                    {e.faces.map((id) => (
                      <Image
                        key={id}
                        src={face(id).avatar}
                        alt=""
                        width={28}
                        height={28}
                        className="size-7 rounded-full object-cover ring-2 ring-midnight"
                      />
                    ))}
                  </span>
                  <span className="text-[12px] text-white/75">Clipped live</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
