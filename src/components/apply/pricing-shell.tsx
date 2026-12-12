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
  /** One screen tall, content sitting at the bottom (pricing). */
  compact?: boolean;
}) {
  return (
    <>
      <SiteHeader base="/" />
      <main id="main" className="page-lift relative isolate z-[1] overflow-hidden bg-bg">
        <div
          aria-hidden="true"
          className={`absolute inset-x-0 top-0 -z-10 overflow-hidden ${
            compact
              ? "h-[5.5rem] [mask-image:linear-gradient(black_85%,transparent)] sm:h-[6rem]"
              : "h-[34rem] [mask-image:linear-gradient(black_65%,transparent)] sm:h-[38rem]"
          }`}
        >
          {/* Compact: only the dark top of the sky, behind the header; the headline sits on white */}
          <div className="hero-sky absolute inset-x-0 top-0 h-[34rem] sm:h-[38rem]" />
          <div className="hero-grain absolute inset-x-0 top-0 h-[34rem] sm:h-[38rem]" />
        </div>
        <div
          className={`mx-auto max-w-[1200px] px-4 sm:px-6 ${
            compact
              ? "flex min-h-svh flex-col justify-end pt-[5.25rem] pb-4 sm:pt-[5.75rem] sm:pb-6"
              : "pt-[calc(clamp(10rem,22vh,13rem)-1.25rem)] pb-24 sm:pb-32"
          }`}
        >
          {children}
        </div>
      </main>
      <SiteFooter base="/" />
    </>
  );
}
