import { FaqList } from "@/components/faq-list";
import { faq, streamerFaq } from "@/lib/faq";

export function FaqSection() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-20 bg-bg py-20 sm:py-28">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <h2
          id="faq-title"
          className="text-center text-[clamp(2.9rem,5.5vw,4.5rem)] leading-[0.98] font-medium tracking-[-0.045em] text-fg"
        >
          Questions, answered.
        </h2>
        <div className="mt-12 sm:mt-14">
          {/* Each side gets its own questions. */}
          <div data-side="clipper">
            <FaqList items={faq} />
          </div>
          <div data-side="streamer">
            <FaqList items={streamerFaq} />
          </div>
        </div>
      </div>
      {/* No FAQPage markup here: /faq carries it for every question, once for the whole site. */}
    </section>
  );
}
