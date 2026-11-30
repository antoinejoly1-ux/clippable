import { EventsFan } from "@/components/events/events-fan";

/*
 * Some of the hype events Clippable clips, as their posters, stacked in a fan you can turn
 * (tap or swipe). Asked for by the team (Discord feedback, "Don't miss out on the
 * most hyped events"). TODO(client): confirm rights to the GTA VI art used in its poster.
 */
const EVENTS = [
  {
    id: "brandrisk",
    name: "Brand Risk Promotions",
    image: "/media/events/poster-brandrisk-v2.webp",
  },
  { id: "gta6", name: "GTA VI", image: "/media/events/poster-gta6-v3.webp" },
  {
    id: "streameruniversity",
    name: "Streamer University",
    image: "/media/events/poster-streamer-university-v3.webp",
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

        {/* Posters: a stacked fan, the headline event in front */}
        <div className="mt-10 sm:mt-16">
          <EventsFan events={EVENTS} />
        </div>
      </div>
    </section>
  );
}
