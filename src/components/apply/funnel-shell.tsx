import type { ReactNode } from "react";
import { Logo } from "@/components/logo";

/** Calm frame for the steps after applying: the logo, a way back, and the page centred. */
export function FunnelShell({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="border-b border-border bg-bg">
        <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between px-5 sm:h-20 sm:px-8">
          {/* Plain links (not <Link>): a full navigation plays the page transition. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" aria-label="Clippable home" className="text-xl text-fg">
            <Logo />
          </a>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/?for=streamer" className="text-[15px] text-fg-muted hover:text-fg">
            Back to the site
          </a>
        </div>
      </header>
      <main id="main" className="bg-bg">
        <div className="mx-auto max-w-[1160px] px-5 pt-14 pb-24 sm:px-8 sm:pt-20">{children}</div>
      </main>
    </>
  );
}
