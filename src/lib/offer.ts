/**
 * The streamer plan, the current promotion, and call booking. Server only.
 *
 * One plan (Unlimited). The promotion decides the price streamers see and how it's framed:
 * today the beta "Founding streamers" offer; later Black Friday or any event, by editing
 * PROMO below (or turning it off with active: false). Prices are whole dollars per month.
 *
 * TODO(client): confirm the regular, beta and annual prices, and set on Vercel:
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
  /** Per month, billed monthly. */
  price: number;
  /** Per month, billed yearly. */
  yearlyPrice: number;
  /** Optional end date (ISO). When set, the page shows a countdown and hides the deal after. */
  endsAt?: string;
};

export const PLAN = {
  name: "Unlimited",
  regularPrice: 149, // TODO(client): confirm
  /** Per month, billed yearly, without a promo. */
  regularYearlyPrice: 119, // TODO(client): confirm
  period: "month",
};

export const PROMO: Promo = {
  active: true,
  badge: "Founding streamers · Beta",
  tab: "Beta price · Only 500 spots available", // TODO(client): confirm the number of spots
  terms: "Beta price, locked in for as long as you stay subscribed.",
  price: 97, // TODO(client): confirm
  yearlyPrice: 79, // TODO(client): confirm the annual price
};

/** One billing option as the plan card shows it. */
export type BillingOption = {
  /** Per month. */
  price: number;
  /** The struck-through regular monthly price. */
  was: number;
  /** Percent off the regular monthly price. */
  pctOff: number;
  /** Billed per year (yearly only). */
  total?: number;
  /** Saved per year compared to paying monthly (yearly only). */
  saveVsMonthly?: number;
};

/**
 * The deal on offer. The plan page is prebuilt, so it doesn't read the clock: a promo with an
 * end date shows a live countdown in the browser; when it ends, set active: false (or remove
 * endsAt) and redeploy. Pass `now` to check expiry where a clock is available.
 */
export function currentDeal(now?: number) {
  const expired = PROMO.endsAt != null && now != null && Date.parse(PROMO.endsAt) <= now;
  const promo = PROMO.active && !expired ? PROMO : null;
  const was = PLAN.regularPrice;
  const monthly = promo ? promo.price : was;
  const yearly = promo ? promo.yearlyPrice : PLAN.regularYearlyPrice;
  const off = (p: number) => Math.round((1 - p / was) * 100);
  return {
    promo,
    monthly: { price: monthly, was, pctOff: off(monthly) } satisfies BillingOption,
    yearly: {
      price: yearly,
      was,
      pctOff: off(yearly),
      total: yearly * 12,
      saveVsMonthly: (monthly - yearly) * 12,
    } satisfies BillingOption,
  };
}

/** A line in the plan card: a short label, an optional tag and an optional explanation (the ⓘ). */
export type Feature = { label: string; tag?: string; info?: string };
export type FeatureGroup = { title: string; items: Feature[] };

/** What streamers get (shown on /apply/plan). */
export const STREAMER_FEATURES: FeatureGroup[] = [
  {
    title: "Clips",
    items: [
      {
        label: "Clips from every stream",
        tag: "Unlimited",
        info: "No caps and no credits: every stream you do gets clipped.",
      },
      {
        label: "Clipped while you're live",
        info: "Moments are cut while the stream is still running, not the next day.",
      },
      { label: "Every big moment, the second it happens" },
      { label: "Captions on every clip", info: "Captions built in, for people scrolling on mute." },
    ],
  },
  {
    title: "Reach",
    items: [
      {
        label: "Whitelisted in the app",
        info: "Clippers browse whitelisted streamers in Clippable and pick who to clip and post.",
      },
      { label: "Listed next to the biggest streamers" },
      {
        label: "Posted on TikTok, Shorts, Reels and X",
        tag: "4 platforms",
        info: "Clippers post your clips on their own accounts, so you reach new audiences.",
      },
    ],
  },
  {
    title: "Setup",
    items: [
      { label: "Kick and Twitch", info: "Connect the channel you stream on. More platforms soon." },
      {
        label: "Nothing to install",
        tag: "Just go live",
        info: "No bot, no software, no overlay. Clippable watches your stream from the outside.",
      },
    ],
  },
];

/** What clippers get with the same plan (shown on /pricing). */
export const CLIPPER_FEATURES: FeatureGroup[] = [
  {
    title: "Clips",
    items: [
      {
        label: "Clips, no limits, no credits",
        tag: "Unlimited",
        info: "Download as many clips as you want. Nothing is counted.",
      },
      {
        label: "Clipped the second it happens",
        info: "Moments are cut while the stream is still live, so you post first.",
      },
      { label: "Captions on every clip", info: "Captions built in, for people scrolling on mute." },
      {
        label: "Vertical and landscape",
        tag: "9:16 · 16:9",
        info: "Vertical for TikTok, Shorts and Reels; landscape for X and YouTube.",
      },
    ],
  },
  {
    title: "Streamers",
    items: [
      {
        label: "Every whitelisted streamer",
        tag: "All of them",
        info: "Every streamer who signed up to be clipped, in one list.",
      },
      { label: "Live alerts", info: "A ping the second a streamer you follow goes live." },
      { label: "Kick and Twitch streams" },
    ],
  },
  {
    title: "Earn",
    items: [
      { label: "Ready for TikTok, Shorts, Reels and X" },
      {
        label: "Campaigns, paid per 1,000 views",
        info: "Join a campaign, post its clips, and earn on every 1,000 views they get.",
      },
    ],
  },
];

/** Shown in the plan card's events box. TODO(client): confirm the line-up. */
export const BIG_EVENTS = [
  { name: "GTA VI launch", note: "Every stream, launch day" },
  { name: "Streamer University", note: "Every speech and moment" },
  { name: "Brand Risk", note: "The whole event, live" },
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
