import { SocialLinks } from "@/components/social-links";
import { site } from "@/lib/site";

const columns = [
  {
    title: "Product",
    links: [
      { label: "Streamers", href: "/streamers" },
      { label: "How it works", href: "#steps" },
      { label: "Events", href: "#events" },
      { label: "Pricing", href: "/pricing" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms", href: "/terms" },
      { label: "Privacy", href: "/privacy" },
    ],
  },
  {
    title: "Contact",
    links: [
      { label: "Email us", href: `mailto:${site.email}` },
      {
        label: "Partnerships",
        href: `mailto:${site.email}?subject=${encodeURIComponent("Partnership")}`,
      },
    ],
  },
];

/* The page's content width; the footer and the wordmark behind it line up with every section. */
const container = "mx-auto w-full max-w-[1200px] px-4 sm:px-6";

/**
 * White footer panel with rounded bottom corners. Scrolling past it uncovers the
 * giant wordmark fixed behind the page, set to the same width as the content.
 */
/** `base` points the homepage's section links back at it from other pages ("/#steps"). */
export function SiteFooter({ base = "" }: { base?: string }) {
  return (
    <>
      <footer className="footer-tint page-lift relative isolate z-[1] mb-[32vw] overflow-hidden rounded-b-[24px] bg-bg shadow-[0_24px_48px_-32px_rgb(1_8_43/0.25)] sm:rounded-b-[40px] md:mb-[calc(min(1200px,100vw-3rem)*0.24+min(1.5vw,20px)+8px)]">
        <div className={`${container} pt-16 pb-8 md:pt-24`}>
          <div className="flex flex-col gap-14 md:flex-row md:justify-between">
            <div>
              <p className="text-[clamp(2rem,3.6vw,3.25rem)] leading-[1] font-medium tracking-[-0.045em] text-fg">
                Every live stream, <br />
                <span className="text-fg-muted">clipped in real time.</span>
              </p>
              <SocialLinks className="mt-8" />
            </div>

            <nav
              aria-label="Footer"
              className="grid grid-cols-2 gap-x-10 gap-y-10 sm:flex sm:gap-[min(8rem,9vw)]"
            >
              {columns.map((col) => (
                <div key={col.title}>
                  <p className="mb-3 text-sm text-fg-muted">{col.title}</p>
                  <ul className="flex flex-col gap-1">
                    {col.links.map((l) => (
                      <li key={l.label}>
                        <a
                          href={l.href.startsWith("#") ? base + l.href : l.href}
                          className="relative inline-flex min-h-7 items-center text-[15px] text-fg underline decoration-transparent underline-offset-4 transition-[text-decoration-color] after:absolute after:-inset-x-2 after:-inset-y-[2px] after:content-[''] hover:decoration-current"
                        >
                          {l.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>

          {/* No second logo here: the big wordmark below is the footer's one logo (client). */}
          <div className="mt-16 border-t border-border pt-6 md:mt-24">
            <p className="text-sm text-fg-muted">
              © <CopyrightYear /> Clippable. Built for clippers and streamers.
            </p>
          </div>
        </div>
      </footer>

      {/* Revealed behind the footer as the page ends */}
      <div
        aria-hidden="true"
        className="footer-sky fixed inset-x-0 bottom-0 z-0 h-[min(900px,100svh)]"
      >
        <div className="grain absolute inset-0" />
        {/* The word "Clippable", edge to edge across the content width (client's pick) */}
        <div className={`${container} footer-mark absolute inset-x-0 bottom-[min(1.5vw,20px)]`}>
          <svg viewBox="0 0 1000 232" className="block w-full fill-white">
            <text
              x="500"
              y="200"
              textAnchor="middle"
              textLength="984"
              lengthAdjust="spacingAndGlyphs"
              fontSize="262"
              fontWeight="600"
              letterSpacing="-14"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              Clippable
            </text>
          </svg>
        </div>
      </div>
    </>
  );
}

/** Cached at build/revalidation time, so the page stays fully static. */
async function CopyrightYear() {
  "use cache";
  return new Date().getFullYear();
}
