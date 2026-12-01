/**
 * The streamer plan, the current promotion, and call booking. Server only.
 *
 * One plan (Unlimited). The promotion decides the price streamers see and how it's framed:
 * today the beta "Founding streamers" offer; later Black Friday or any event, by editing
 * PROMO below (or turning it off with active: false). Prices are whole dollars per month.
 *
 * TODO(client): confirm the regular price and the founder price, and set on Vercel:
 * - STREAMER_CHECKOUT_URL  a Stripe Payment Link (or checkout URL) for the promo price
 * - CLIPPER_CHECKOUT_URL   the same for clippers (/pricing)
 * - BOOKING_URL            a Cal.com or Calendly link for big channels (embedded on /apply/call)
 * Until they're set, both pages fall back to emailing the team, so nothing is a dead end.
 */

export type Promo = {
  active: boolean;
  /** Small label above the headline, e.g. "Founding streamers" or "Black Friday". */
  badge: string;
  /** The tab on top of the plan card, e.g. "Beta price · Only 500 spots available". */
  tab: string;
  /** The deal in one line, under the price. */
  terms: string;
  price: number;
  /** Optional end date (ISO). When set, the page shows a countdown and hides the deal after. */
  endsAt?: string;
};

export const PLAN = {
  name: "Unlimited",
  regularPrice: 149, // TODO(client): confirm
  period: "month",
  features: [
    "Unlimited clips from every stream",
    "Clipped in real time, while you're live",
    "Every big moment, the second it happens",
    "Captions on every clip",
    "Whitelisted: clippers find you in the app",
    "Listed next to the biggest streamers",
    "Clips posted to TikTok, Shorts, Reels and X",
    "Kick and Twitch",
    "Nothing to install: just go live",
  ],
};

export const PROMO: Promo = {
  active: true,
  badge: "Founding streamers · Beta",
  tab: "Beta price · Only 500 spots available", // TODO(client): confirm the number of spots
  terms: "Beta price, locked in for as long as you stay subscribed.",
  price: 97, // TODO(client): confirm
};

/**
 * The deal on offer. The plan page is prebuilt, so it doesn't read the clock: a promo with an
 * end date shows a live countdown in the browser; when it ends, set active: false (or remove
 * endsAt) and redeploy. Pass `now` to check expiry where a clock is available.
 */
export function currentDeal(now?: number) {
  const expired = PROMO.endsAt != null && now != null && Date.parse(PROMO.endsAt) <= now;
  const live = PROMO.active && !expired;
  return {
    promo: live ? PROMO : null,
    price: live ? PROMO.price : PLAN.regularPrice,
    savePct: live ? Math.round((1 - PROMO.price / PLAN.regularPrice) * 100) : 0,
  };
}

/** What clippers get with the same plan (shown on /pricing). */
export const CLIPPER_FEATURES = [
  "Unlimited clips: no limits, no credits",
  "Every whitelisted streamer, clipped in real time",
  "Clipped the second it happens",
  "Live alerts the second they go live",
  "Captions on every clip",
  "Vertical 9:16 or landscape 16:9 downloads",
  "Kick and Twitch streams",
  "Big events clipped live",
  "Ready to post on TikTok, Shorts, Reels and X",
  "Join campaigns and earn on every 1,000 views",
];

export const checkoutUrl = safeUrl(process.env.STREAMER_CHECKOUT_URL);
/** TODO(client): CLIPPER_CHECKOUT_URL on Vercel (Stripe link for clippers). */
export const clipperCheckoutUrl = safeUrl(process.env.CLIPPER_CHECKOUT_URL);
export const bookingUrl = safeUrl(process.env.BOOKING_URL);

/** Only https links, so a typo in an env var can't become a javascript: link. */
function safeUrl(v: string | undefined): string {
  if (!v) return "";
  try {
    const u = new URL(v);
    return u.protocol === "https:" ? u.toString() : "";
  } catch {
    return "";
  }
}
