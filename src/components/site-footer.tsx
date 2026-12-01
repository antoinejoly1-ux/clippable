import { GLYPH, Logo } from "@/components/logo";
import { SocialLinks } from "@/components/social-links";
import { site } from "@/lib/site";

const columns = [
  {
    title: "Product",
    links: [
      { label: "Streamers", href: "#streamers" },
      { label: "How it works", href: "#steps" },
      { label: "Events", href: "#events" },
      { label: "Pricing", href: "/pricing" },
      { label: "FAQ", href: "#faq" },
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

/* One white logo mark per tile, every other row shifted half a tile (two layers), well spaced. */
const TILE = { w: 334, h: 244 };
const markSvg = (x: number, y: number) =>
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='179 303 642 394' x='${x}' y='${y}' width='112' height='70'><path fill='white' d='${GLYPH}'/></svg>`;
const PATTERN = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='${TILE.w}' height='${TILE.h}'>${markSvg(28, 28)}${markSvg(195, 150)}</svg>`,
)}")`;

/* The page's content width; the footer and the wordmark behind it line up with every section. */
const container = "mx-auto w-full max-w-[1200px] px-4 sm:px-6";

/**
 * White footer panel with rounded bottom corners. Scrolling past it uncovers the
 * giant wordmark fixed behind the page, set to the same width as the content.
 */
export function SiteFooter() {
  return (
    <>
      <footer className="page-lift relative z-[1] mb-[32vw] rounded-b-[24px] bg-bg shadow-[0_24px_48px_-32px_rgb(1_8_43/0.25)] sm:rounded-b-[40px] md:mb-[min(16vw,192px)]">
        <div className={`${container} pt-6 pb-8 sm:pt-8`}>
          <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:gap-12">
            {/* Left: the brand panel, as on the original site: the blue gradient, the marks, the logo */}
            <div className="footer-panel relative isolate flex min-h-[19rem] flex-col justify-between overflow-hidden rounded-[20px] p-7 text-white sm:min-h-[22rem] sm:p-9">
              <div
                aria-hidden="true"
                className="absolute -inset-[40%] -z-10 rotate-[-14deg] opacity-25"
                style={{ backgroundImage: PATTERN, backgroundSize: `${TILE.w}px ${TILE.h}px` }}
              />
              <div aria-hidden="true" className="grain absolute inset-0 -z-10" />
              <svg
                aria-hidden="true"
                viewBox="179 303 642 394"
                className="absolute -right-[8%] -bottom-[14%] -z-10 w-[72%] fill-white opacity-20"
              >
                <path d={GLYPH} />
              </svg>
              <a href="#top" aria-label="Clippable, back to top" className="w-fit text-2xl">
                <span className="[--logo-mark:white]">
                  <Logo />
                </span>
              </a>
              <p className="max-w-[16ch] text-[clamp(1.8rem,3vw,2.6rem)] leading-[1.02] font-medium tracking-[-0.045em]">
                Every live stream, <span className="text-white/65">clipped in real time.</span>
              </p>
            </div>

            {/* Right: where to go next */}
            <div className="flex flex-col justify-between gap-10 md:py-4">
              <nav
                aria-label="Footer"
                className="grid grid-cols-2 gap-x-10 gap-y-10 sm:grid-cols-3 sm:gap-x-[min(5rem,6vw)]"
              >
                {columns.map((col) => (
                  <div key={col.title}>
                    <p className="mb-4 text-[13px] font-medium tracking-[0.08em] text-fg-muted uppercase">
                      {col.title}
                    </p>
                    <ul className="flex flex-col gap-2.5">
                      {col.links.map((l) => (
                        <li key={l.label}>
                          <a
                            href={l.href}
                            className="relative inline-flex min-h-11 items-center text-[15px] text-fg underline decoration-transparent underline-offset-4 transition-[text-decoration-color] after:absolute after:-inset-x-2 after:-inset-y-[5px] after:content-[''] hover:decoration-current"
                          >
                            {l.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </nav>
              <SocialLinks />
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
            <a href="#top" aria-label="Clippable, back to top" className="text-lg">
              <Logo />
            </a>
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
        {/* Tablet and desktop: a tilted pattern of small logo marks, fading out to the corners */}
        <div className="footer-pattern absolute inset-0 hidden overflow-hidden md:block">
          <div
            className="absolute -inset-[30%] rotate-[-14deg]"
            style={{ backgroundImage: PATTERN, backgroundSize: `${TILE.w}px ${TILE.h}px` }}
          />
        </div>
        <div
          className={`${container} footer-mark absolute inset-x-0 bottom-0 h-[min(36vw,470px)] overflow-hidden md:hidden`}
        >
          {/* The logo mark, edge to edge, cropped at the bottom and fading out towards the top */}
          <svg
            viewBox="179 303 642 394"
            className="block w-full [mask-image:linear-gradient(to_top,black_35%,rgb(0_0_0/0.25))] fill-white"
          >
            <path d={GLYPH} />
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
