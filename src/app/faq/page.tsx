import type { Metadata } from "next";
import { PricingShell } from "@/components/apply/pricing-shell";
import { JsonLd } from "@/components/json-ld";
import { faq, streamerFaq } from "@/lib/faq";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Every question about Clippable, answered: for clippers (clips, earnings, platforms) and for streamers (getting clipped live, pricing, getting started).",
  alternates: { canonical: "/faq" },
};

type Item = { q: string; a: string };

/* Every question on one page, every answer open: clippers first, then streamers on night. */
export default function FaqPage() {
  return (
    <PricingShell>
      <FaqBlock id="clippers" title="Clipper Questions" items={faq} />
      <div className="faq-night mt-16 rounded-[20px] bg-bg px-4 pt-16 pb-20 text-fg sm:mt-24 sm:rounded-[28px] sm:px-8 sm:pt-20 sm:pb-24">
        <FaqBlock id="streamers" title="Streamer Questions" items={streamerFaq} />
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [...faq, ...streamerFaq].map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />
    </PricingShell>
  );
}

function FaqBlock({ id, title, items }: { id: string; title: string; items: Item[] }) {
  // Two columns on wide screens, each its own stack (as on the homepage).
  const half = Math.ceil(items.length / 2);
  const columns = [items.slice(0, half), items.slice(half)];
  const Heading = id === "clippers" ? "h1" : "h2";
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24">
      <Heading
        id={`${id}-title`}
        className="text-center text-[clamp(2.9rem,5.5vw,4.5rem)] leading-[0.98] font-medium tracking-[-0.045em] text-balance text-fg"
      >
        {title}
      </Heading>
      <div className="mt-12 grid items-start gap-2 sm:mt-14 lg:grid-cols-2 lg:gap-4">
        {columns.map((col, c) => (
          <ul key={c} className="flex flex-col gap-2">
            {col.map((f) => (
              <li
                key={f.q}
                className="faq-card rounded-[var(--radius-card)] border border-border bg-bg-subtle"
              >
                <h3 className="px-5 pt-5 pb-3 text-[17px] font-medium tracking-[-0.01em] text-fg">
                  {f.q}
                </h3>
                <p className="max-w-[62ch] px-5 pb-6 text-base leading-relaxed text-pretty text-fg-muted">
                  {f.a}
                </p>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
