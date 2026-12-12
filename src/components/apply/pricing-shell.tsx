import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

/**
 * A page that looks like the rest of the site: the real header (its section links point back
 * to the homepage), the hero's sky at the top, the content centred, and the real footer.
 */
export function PricingShell({
  children,
  compact = false,
}: {
  children: ReactNode;
  /** Less space above the content, so a pricing page fits one screen. */
  compact?: boolean;
}) {
  return (
    <>
      <SiteHeader base="/" />
      <main id="main" className="page-lift relative isolate z-[1] overflow-hidden bg-bg">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -z-10 h-[34rem] [mask-image:linear-gradient(black_65%,transparent)] sm:h-[38rem]"
        >
          <div className="hero-sky absolute inset-0" />
          <div className="hero-grain absolute inset-0" />
        </div>
        <div
          className={`mx-auto max-w-[1200px] px-4 pb-24 sm:px-6 sm:pb-32 ${
            compact
              ? "pt-[5.75rem] sm:pt-[clamp(6rem,13vh,8rem)] [@media(max-height:820px)]:pt-[5.75rem]"
              : "pt-[calc(clamp(10rem,22vh,13rem)-1.25rem)]"
          }`}
        >
          {children}
        </div>
      </main>
      <SiteFooter base="/" />
    </>
  );
}
