import { EventCard, type EventItem } from "@/components/events/event-card";
import { EventsFan } from "@/components/events/events-fan";

/*
 * Some of the hype events Clippable clips, as their posters: side by side on desktop, a
 * stacked fan to tap or swipe on phones and tablets. Asked for by the team (Discord feedback, "Don't miss out on the
 * most hyped events"). TODO(client): confirm rights to the GTA VI art used in its poster.
 */
/*
 * Hover clips: the moment itself. TODO(client): send the real clips (Jason and Lucia from the
 * GTA VI trailer, Kai Cenat's speech at Streamer University, a Brand Risk fight). Until then,
 * each poster plays a stream clip we already have, as a placeholder.
 * Streamer Awards card: add it here once there's a poster (IShowSpeed with the award).
 */
const EVENTS: EventItem[] = [
  {
    id: "brandrisk",
    name: "Brand Risk Promotions",
    image: "/media/events/poster-brandrisk-v2.webp",
    video: "/media/hero-n3on2.m", // placeholder
  },
  {
    id: "gta6",
    name: "GTA VI",
    image: "/media/events/poster-gta6-v3.webp",
    video: "/media/signup/pbm", // placeholder
  },
  {
    id: "streameruniversity",
    name: "Streamer University",
    image: "/media/events/poster-streamer-university-v3.webp",
    video: "/media/cta-kai", // placeholder
  },
];

export function EventsSection() {
  return (
    <section
      id="events"
      aria-labelledby="events-title"
      className="scroll-mt-16 overflow-x-clip bg-bg py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <h2
          id="events-title"
          className="mx-auto text-center text-[clamp(2.9rem,5.5vw,4.5rem)] leading-[0.98] font-medium tracking-[-0.045em] text-balance text-fg"
        >
          <span className="block text-fg-muted">Big events.</span>
          Clipped in real time.
        </h2>

        {/* Phones and tablets: a stacked fan to tap or swipe, the headline event in front */}
        <div className="mt-10 sm:mt-16 lg:hidden">
          <EventsFan events={EVENTS} />
        </div>
        {/* Desktop: the three posters side by side; hovering one lifts it, the others step back */}
        <ul
          className="posters mt-16 hidden gap-5 pt-2 pb-4 lg:grid"
          style={{ gridTemplateColumns: `repeat(${EVENTS.length}, minmax(0, 1fr))` }}
        >
          {EVENTS.map((e) => (
            <EventCard key={e.id} e={e} />
          ))}
        </ul>
      </div>
    </section>
  );
}
