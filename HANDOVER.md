# Clippable website: handover

Everything needed to run, deploy and edit the Clippable marketing site. All code, images and
videos are in this repository: there is nothing else to download.

## 1. What you're getting

- **Stack:** Next.js 16 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS v4. Node 20+.
- **Pages:** `/` (clippers), `/streamers`, `/pricing`, `/faq`, `/signup`, `/apply` (+ `/apply/plan`,
  `/apply/call`), `/terms`, `/privacy`. Plus `sitemap.xml`, `robots.txt`, `llms.txt`, share images.
- **Media:** `public/media/` (~60 MB), already web-ready (WebP images; every video in AV1 + H.264,
  silent, with a poster frame).
- **Current preview:** https://clippable.vercel.app (password-protected).

## 2. Run it locally

```bash
npm install
cp .env.example .env.local   # optional locally: everything has a safe default
npm run dev                  # http://localhost:3000
```

Before every deploy: `npm run check && npm run build` (types, lint, formatting, production build).

## 3. Deploy (Vercel recommended)

1. Import this repo in Vercel (framework: Next.js, no build settings to change).
2. Set the environment variables below.
3. Add your domain in Vercel → Domains, and set `NEXT_PUBLIC_SITE_URL` to it.
4. Deploy. Pushing to `main` deploys production; any other branch gets its own preview URL.

Any Node host works too (`npm run build && npm start`); on non-Vercel hosts make sure the proxy
in front sets `x-forwarded-for` (used for rate limiting).

## 4. Environment variables

| Variable                | Needed             | What it does                                                                                                                            |
| ----------------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`  | **Yes, at launch** | Your real domain, e.g. `https://clippable.com`. Used for canonical URLs, sitemap, share images.                                         |
| `SITE_INDEXABLE`        | **Yes, at launch** | `true` lets search engines index the site. Leave unset on staging.                                                                      |
| `SITE_PUBLIC`           | **Yes, at launch** | `true` removes the password page.                                                                                                       |
| `SITE_PASSWORD`         | Pre-launch only    | Password for the preview gate. Delete at launch.                                                                                        |
| `GATE_SECRET`           | Pre-launch only    | Long random string that signs the gate cookie (`openssl rand -hex 32`).                                                                 |
| `LEADS_WEBHOOK_URL`     | **Yes**            | Where streamer/clipper sign-ups are sent (Zapier, Make, Slack, Discord, Sheets webhook). Until set, entries only appear in server logs. |
| `STREAMER_CHECKOUT_URL` | Optional           | Stripe Payment Link for the streamer offer.                                                                                             |
| `CLIPPER_CHECKOUT_URL`  | Optional           | Stripe Payment Link for clippers (`/pricing`).                                                                                          |
| `BOOKING_URL`           | Optional           | Cal.com / Calendly link embedded on `/apply/call`.                                                                                      |

**Launch checklist:** set `NEXT_PUBLIC_SITE_URL`, `SITE_PUBLIC=true`, `SITE_INDEXABLE=true`,
`LEADS_WEBHOOK_URL`; remove `SITE_PASSWORD` and `GATE_SECRET`; redeploy. The build refuses to
publish a public production site that isn't indexable, so a half-done launch fails loudly.

## 5. Where to edit things

| What                                                          | File                                                                  |
| ------------------------------------------------------------- | --------------------------------------------------------------------- |
| Site name, URL, description, social links, **Discord invite** | `src/lib/site.ts`                                                     |
| Streamers (names, platforms, photos, rates)                   | `src/lib/streamers.ts`                                                |
| FAQ (both clipper and streamer)                               | `src/lib/faq.ts`                                                      |
| Prices / offer                                                | `src/lib/offer.ts`                                                    |
| Events cards                                                  | `src/components/events/events-section.tsx`                            |
| Campaign cards                                                | `src/components/audience/audience-section.tsx`                        |
| Final banner clips                                            | `src/components/cta-reel.tsx`                                         |
| Colours, radii, fonts (design tokens)                         | `src/app/globals.css`                                                 |
| Security headers / CSP, redirects                             | `next.config.ts`                                                      |
| Pages and metadata                                            | `src/app/**/page.tsx` (shared helper `pageMeta` in `src/lib/site.ts`) |

Brand notes and palette: `docs/BRAND.md`, `docs/brand-palette.png`.

**Adding a video:** put the source in, run `scripts/encode-clips.sh` (needs `ffmpeg`), which
writes the `.av1.mp4` + `.h264.mp4` pair; reference it without the extension.
**Adding a third-party script or embed:** add its origin to the CSP in `next.config.ts`, or the
browser will block it.

## 6. Branches

- `main`: the site. This is what to deploy.
- `staging`: same as main without the password gate (preview only).
- `hero-variations`, `layouts-v2`, `archive/*`: design explorations, safe to ignore or delete.

## 7. Open items (need answers from the Clippable team)

- [ ] Discord invite link (both Discord buttons point to discord.com for now) → `src/lib/site.ts`
- [ ] Sign-up destination → `LEADS_WEBHOOK_URL`
- [ ] Streamer pricing: confirm the final numbers → `src/lib/offer.ts`
- [ ] Rakai's Twitch handle and rates for the newer streamer names → `src/lib/streamers.ts`
- [ ] Stripe links and booking link, if those flows are used
- [ ] Final domain

## 8. Security notes

- Forms are same-origin only and rate-limited per IP; the API never caches.
- Strict security headers and CSP are set in `next.config.ts`.
- For a hard limit across servers, add a Vercel Firewall rate-limit rule on `/api/*`.
- No secrets are stored in the repo; all of them live in environment variables.
