import type { ReactNode } from "react";

/** A top-level part of the brand kit page: a big title with an optional action on the right. */
export function Section({
  id,
  title,
  aside,
  children,
}: {
  id: string;
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <h2
          id={`${id}-title`}
          className="text-[clamp(2rem,4vw,2.75rem)] leading-none font-medium tracking-[-0.04em] text-fg"
        >
          {title}
        </h2>
        {aside}
      </div>
      <div className="mt-10 flex flex-col gap-14 sm:gap-16">{children}</div>
    </section>
  );
}

/** One item: its name and a short rule on the left, the artwork and files on the right. */
export function Row({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-5 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-10">
      <div>
        <h3 className="text-[17px] font-medium tracking-[-0.01em] text-fg">{title}</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-pretty text-fg-muted">{text}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** A plain-text card used for specimens. */
export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-card border border-border p-6 sm:p-8 ${className}`}>{children}</div>
  );
}
