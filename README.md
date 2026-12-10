# Clippable: marketing website

The public website for Clippable. It's a light, motion-rich marketing site with two audiences:
**clippers** at `/` and **streamers** at `/streamers`. It also has an apply flow and a pricing page.

> Deploying or launching? Read [`HANDOVER.md`](HANDOVER.md) first. It covers environment
> variables, the launch checklist and the open items.

## Quick start

```bash
npm install
cp .env.example .env.local   # optional: every variable has a safe default
npm run dev                  # http://localhost:3000
```

| Command          | What it does                                                         |
| ---------------- | -------------------------------------------------------------------- |
| `npm run dev`    | Dev server (Turbopack)                                               |
| `npm run build`  | Production build (`npm start` serves it)                             |
| `npm run check`  | Route types + TypeScript + ESLint + Prettier. Run before every push. |
| `npm run format` | Format everything with Prettier                                      |

Requires Node 20+ (see `.nvmrc`). CI (`.github/workflows/ci.yml`) runs `check`, `build` and `npm audit`.

## Stack

- **Next.js 16** (App Router, Cache Components, Turbopack) · **React 19** · **TypeScript strict**
- **Tailwind CSS v4**: config lives in CSS (`src/app/globals.css`); there's no `tailwind.config`
- **Lenis** for smooth scrolling. There are no other runtime dependencies.

> **For AI assistants:** Next.js 16 differs from most training data. Check the bundled docs in
> `node_modules/next/dist/docs/` before using a Next API (see `AGENTS.md`). For example, request
> interception lives in `src/proxy.ts` (formerly `middleware.ts`).

## Project map

```
src/
  app/                      Routes (App Router)
    page.tsx                /            clipper homepage (renders <HomePage>)
    streamers/page.tsx      /streamers   streamer homepage (same <HomePage>, streamer side)
    pricing/ faq/ signup/   other pages
    apply/                  /apply, /apply/plan, /apply/call: streamer application funnel
    terms/ privacy/         legal pages
    api/apply/route.ts      POST: receives applications and sign-ups, forwards to LEADS_WEBHOOK_URL
    api/gate/route.ts       POST: pre-launch password check
    gate/                   pre-launch password page
    layout.tsx              root layout, default metadata, audience-switch script
    globals.css             design tokens, Tailwind theme, all custom CSS and animations
    sitemap.ts robots.ts manifest.ts llms.txt/   SEO and AI metadata routes
    opengraph-image.jpg …   share images (file-based metadata)
  proxy.ts                  pre-launch password gate (request interception)
  components/
    home-page.tsx           the homepage body, section by section
    site-header.tsx  site-footer.tsx  mobile-menu.tsx  button.tsx  logo.tsx
    story/                  hero scroll story (clip being cut, posted, "Clipped in real time.")
    streamers/              clipper side: rotating streamer list with photos
    streamer-side/          streamer side: "Get discovered" orbit, apply dialog
    steps/  events/  audience/  faq-*  final-cta.tsx  cta-reel.tsx   homepage sections
    apply/                  apply funnel and pricing UI
  lib/                      content and helpers (edit content here, not in components)
    site.ts                 name, URL, socials, Discord link, pageMeta() helper
    streamers.ts            streamer list (names, platforms, photos)
    faq.ts                  both FAQs
    offer.ts                prices, checkout and booking links
    story.ts  apply.ts  orbit-faces.ts   content for the hero story, apply flow, orbit
    gate.ts  request-guard.ts            password gate, same-origin check, rate limits
public/
  media/                    all images (WebP) and videos (AV1 + H.264 + poster)
  brand/                    logo files
docs/BRAND.md               brand guide (+ docs/brand-palette.png)
scripts/encode-clips.sh     turns source videos into the web formats used here
```

## How the important parts work

- **Two audiences, one page:** `/` and `/streamers` both render `<HomePage>`. An inline script in
  `layout.tsx` sets `data-side` on `<html>` before paint, based on the path, `?for=` or the last
  choice saved in localStorage. CSS and components show the right copy for each side, so the
  page never flashes the wrong version. `/?for=streamers` redirects to `/streamers` (`next.config.ts`).
- **Pre-launch gate:** while `SITE_PUBLIC` isn't `"true"` and `SITE_PASSWORD` is set,
  `src/proxy.ts` sends visitors to `/gate`. The cookie is HMAC-signed with a PBKDF2-derived key
  (`src/lib/gate.ts`). At launch, delete the two variables and the gate disappears.
- **Leads:** the apply flow and the sign-up form POST to `/api/apply`. That route checks the
  request comes from this site, the content type and body size, and a per-IP rate limit, then
  forwards to `LEADS_WEBHOOK_URL`. Until that's set, it logs instead.
- **Video:** every clip ships as `name.av1.mp4` + `name.h264.mp4` (+ `name.m.*` mobile cuts in
  some places), silent and with a poster frame. Components take the path without the extension.
  Videos load lazily and pause when off screen.
- **SEO:** every page uses `pageMeta()` from `src/lib/site.ts` (title, description, canonical,
  Open Graph, Twitter). Sitewide JSON-LD sits in the layout, and page JSON-LD next to its page.
  Search indexing is off unless `SITE_INDEXABLE=true`.
- **Security:** CSP and security headers are in `next.config.ts`. Adding a third-party script,
  font or embed means adding its origin to the CSP.

## Conventions

- **Colours:** use semantic tokens (`bg-bg`, `text-fg`, `text-fg-muted`, `bg-accent`, `border-border`,
  `text-royal`…) from `globals.css`, never raw hex values.
- **Contrast:** white text on `blue` (#3574EF) is for large or bold text only; use `royal` (#204FCE)
  behind small white text.
- **Shapes:** 6px radius for controls and 10–12px for cards. Light mode only.
- **Buttons:** every call-to-action uses `<Button>` (`src/components/button.tsx`). Buttons are
  plain with no icons; pressing one gives a small scale-down, and they never move on hover.
- **Style:** no gradient text, glow blobs or badge clutter. Emphasis is two-tone type (ink + muted).
- **Clips:** always vertical 9:16.
- **Site-wide facts** (name, URL, socials) live only in `src/lib/site.ts`.
- **New public routes:** add them to `src/app/sitemap.ts` and give them metadata via `pageMeta()`.
- **Motion:** respect `prefers-reduced-motion`. Every animation has a reduced fallback.
- **Stale CSS:** if CSS changes don't show up in a build, clear Turbopack's cache with `rm -rf .next`.
