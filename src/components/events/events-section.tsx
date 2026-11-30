import Image from "next/image";

/*
 * Some of the hype events Clippable clips, as their posters. Hovering one lifts it a touch
 * while the others step back. Asked for by the team (Discord feedback, "Don't miss out on the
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
    image: "/media/events/poster-streamer-university-v2.webp",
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

        {/* Posters: one row of three on every screen, the headline event in the middle */}
        <ul className="posters mt-10 grid grid-cols-3 gap-2 pt-2 pb-4 sm:mt-16 sm:gap-3 md:gap-5">
          {EVENTS.map((e) => (
            <li
              key={e.id}
              className="poster relative aspect-[1558/2481] overflow-hidden rounded-[10px] bg-midnight shadow-[0_24px_48px_-30px_rgb(1_8_43/0.65)] sm:rounded-[var(--radius-card)]"
            >
              <Image
                src={e.image}
                alt={`${e.name} poster`}
                fill
                sizes="(min-width: 1200px) 370px, 33vw"
                quality={90}
                className="object-cover"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
