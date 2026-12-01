import { Button } from "@/components/button";
import { Logo } from "@/components/logo";
import { MobileMenu } from "@/components/mobile-menu";
import { site } from "@/lib/site";

/** Each side of the site has its own menu; `side` hides a link on the other one. */
type NavLink = { label: string; href: string; side?: "clipper" | "streamer" };
// Clipper side: Streamers opens the streamer side of the site; the rest are on this page.
const LINKS: NavLink[] = [
  { label: "Streamers", href: "/?for=streamer", side: "clipper" },
  { label: "How it works", href: "#steps", side: "clipper" },
  { label: "Events", href: "#events", side: "clipper" },
  { label: "Pricing", href: "/pricing", side: "clipper" },
  { label: "How it works", href: "#streamer-how", side: "streamer" },
  { label: "Get discovered", href: "#discovered", side: "streamer" },
  { label: "Apply", href: "#apply", side: "streamer" },
];

/** The Discord mark (Simple Icons, CC0). */
const DISCORD =
  "M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z";

/** Logo left, segmented nav centred, account actions right (after ctrl.xyz). */
export function SiteHeader({ base = "" }: { base?: string }) {
  // On pages other than the homepage, its section links point back to it ("/#steps").
  const links = LINKS.map((l) => (l.href.startsWith("#") ? { ...l, href: base + l.href } : l));
  return (
    <header className="site-header hero-rise fixed inset-x-0 top-0 z-50 [animation-delay:700ms]">
      <div className="mx-auto grid h-16 max-w-[1200px] grid-cols-[1fr_auto] items-center gap-2 px-3 min-[360px]:gap-4 min-[360px]:px-4 sm:h-20 sm:px-6 lg:grid-cols-[1fr_auto_1fr]">
        <a
          href={base ? "/" : "#top"}
          className="hdr-logo justify-self-start text-xl sm:text-2xl"
          aria-label="Clippable, back to top"
        >
          <Logo />
        </a>
        <nav aria-label="Main" className="hidden lg:block">
          {(["clipper", "streamer"] as const).map((side) => (
            <ul
              key={side}
              data-side={side}
              className="hdr-pill flex h-11 items-center rounded-[10px] px-1.5 text-[15px] font-medium"
            >
              {links
                .filter((l) => !l.side || l.side === side)
                .map((l, i) => (
                  <li key={l.href} className="flex items-center">
                    {i > 0 && <span aria-hidden="true" className="hdr-rule h-3.5 w-px" />}
                    <a
                      href={l.href}
                      className="rounded-[7px] px-4 py-2 whitespace-nowrap transition-[background-color,scale] duration-300 hover:bg-[rgb(128_140_170/0.16)] active:scale-[0.96]"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
            </ul>
          ))}
        </nav>
        <div className="flex items-center gap-1.5 justify-self-end sm:gap-2">
          <a
            href={site.loginUrl}
            className="hdr-ink hidden h-11 items-center rounded-[10px] px-4 text-[15px] font-medium whitespace-nowrap transition-[background-color,scale] duration-300 select-none hover:bg-[rgb(128_140_170/0.16)] active:scale-[0.96] sm:inline-flex"
          >
            Log in
          </a>
          <span data-side="clipper" className="contents">
            <Button
              href={site.signupUrl}
              variant="dark"
              size="sm"
              className="hdr-cta max-[359px]:px-3"
            >
              {/* Preview: hero version B (?hero=switch) puts the main CTA up here instead */}
              <span className="hdr-cta-a">Create account</span>
              <span className="hdr-cta-b">
                Start clipping<span className="max-sm:hidden"> now</span>
              </span>
            </Button>
          </span>
          <span data-side="streamer" className="contents">
            <Button
              href={`${base}#apply`}
              variant="dark"
              size="sm"
              className="hdr-cta max-[359px]:px-3"
            >
              Apply<span className="max-[379px]:hidden">&nbsp;as a streamer</span>
            </Button>
          </span>
          <a
            href={site.discordUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Join the Clippable Discord"
            title="Join our Discord"
            className="hdr-ink hidden size-11 items-center justify-center rounded-[10px] transition-[background-color,color,scale] duration-300 hover:bg-[#5865F2] hover:text-white active:scale-[0.94] sm:flex"
          >
            <svg viewBox="0 0 24 24" className="size-[22px]" fill="currentColor" aria-hidden="true">
              <path d={DISCORD} />
            </svg>
          </a>
          <MobileMenu links={links} loginUrl={site.loginUrl} discordUrl={site.discordUrl} />
        </div>
      </div>
    </header>
  );
}
