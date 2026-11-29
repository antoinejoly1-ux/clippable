import Image from "next/image";

/*
 * Some of the hype events Clippable clips, as their posters. Hovering one lifts it a touch
 * while the others step back. Asked for by the team (Discord feedback, "Don't miss out on the
 * most hyped events"). TODO(client): confirm rights to the GTA VI art used in its poster.
 */
const EVENTS = [
  { id: "gta6", name: "GTA VI", image: "/media/events/poster-gta6.webp" },
  { id: "brandrisk", name: "Brand Risk Promotions", image: "/media/events/poster-brandrisk.webp" },
  {
    id: "streameruniversity",
    name: "Streamer University",
    image: "/media/events/poster-streamer-university.webp",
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
          className="mx-auto text-center text-[clamp(2.25rem,5vw,4.5rem)] leading-[0.98] font-medium tracking-[-0.045em] text-balance text-fg"
        >
          <span className="block text-fg-muted">Don&rsquo;t miss a moment.</span>
          The most hyped events, clipped.
        </h2>

        {/* Posters: a row on desktop, a swipeable rail on phones */}
        <ul className="posters -mx-4 mt-12 flex snap-x snap-mandatory [scrollbar-width:none] gap-3 overflow-x-auto px-4 pt-3 pb-6 sm:mt-16 md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
          {EVENTS.map((e) => (
            <li
              key={e.id}
              className="poster relative aspect-[1558/2481] w-[72vw] max-w-[22rem] shrink-0 snap-center overflow-hidden rounded-[var(--radius-card)] bg-midnight shadow-[0_30px_60px_-34px_rgb(1_8_43/0.65)] md:w-auto md:max-w-none"
            >
              <Image
                src={e.image}
                alt={`${e.name} poster`}
                fill
                sizes="(min-width: 1200px) 370px, (min-width: 768px) 31vw, 72vw"
                className="object-cover"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
