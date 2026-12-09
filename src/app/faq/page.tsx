import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import { PricingShell } from "@/components/apply/pricing-shell";
import { FaqList } from "@/components/faq-list";
import { JsonLd } from "@/components/json-ld";
import { faq, streamerFaq } from "@/lib/faq";

export const metadata: Metadata = {
  ...pageMeta({
    title: "FAQ",
    description:
      "Every question about Clippable, answered: for clippers (clips, earnings, platforms) and for streamers (getting clipped live, pricing, getting started).",
    path: "/faq",
  }),
};

type Item = { q: string; a: string };

/* Every question on one page, every answer open (each can be closed): clippers, then streamers on night. */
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
  const Heading = id === "clippers" ? "h1" : "h2";
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24">
      <Heading
        id={`${id}-title`}
        className="text-center text-[clamp(2.9rem,5.5vw,4.5rem)] leading-[0.98] font-medium tracking-[-0.045em] text-balance text-fg"
      >
        {title}
      </Heading>
      <div className="mt-12 sm:mt-14">
        <FaqList items={items} allOpen />
      </div>
    </section>
  );
}
