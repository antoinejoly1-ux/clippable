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

/**
 * Clipper pricing (/pricing), from the Clippable team's plan sheet. Whole dollars.
 * Monthly has an intro price for the first month; quarterly and yearly are billed up front.
 */
export const CLIPPER_PRICING = {
  monthly: 68,
  /** First month on the monthly plan (50% off). */
  firstMonth: 34,
  /** Billed every 3 months, and the discount the team advertises for it. */
  quarterly: 170,
  quarterlyOff: 15,
  /** Billed every year, and its advertised discount. */
  yearly: 570,
  yearlyOff: 30,
  /** The free tier. */
  free: { streamers: 2, clips: 10 },
};

/** A billing choice on the plan card: its tab, the per-month price and the lines under it. */
export type PlanOption = {
  id: string;
  /** Tab label, e.g. "Quarterly". */
  label: string;
  /** Small chip on the tab, e.g. "-30%". */
  chip?: string;
  /** Per month, as shown big. */
  price: number;
  /** Struck-through price, if any. */
  was?: number;
  /** % off, shown next to the plan name (0 hides it). */
  pctOff: number;
  /** What the % off applies to, e.g. "first month". */
  pctNote?: string;
  /** Overrides the tab above the card while this option is picked. */
  tab?: string;
  /** How it's billed, under the price. */
  billed: string;
  /** Under the button: what this option saves (bold part, then the rest). */
  save?: [string, string];
  /** Under the button when this option saves nothing: points at the best option. */
  upsell?: { to: string; text: [string, string] };
};

/** The three clipper billing options, as the plan card shows them. */
export function clipperOptions(): PlanOption[] {
  const p = CLIPPER_PRICING;
  const yearSaves = p.monthly * 12 - p.yearly;
  const quarterSaves = p.monthly * 3 - p.quarterly;
  const off = (perMonth: number) => Math.round((1 - perMonth / p.monthly) * 100);
  return [
    {
      id: "monthly",
      tab: "50% off your first month",
      label: "Monthly",
      price: p.firstMonth,
      was: p.monthly,
      pctOff: off(p.firstMonth),
      billed: `$${p.firstMonth} your first month, then $${p.monthly}/month. Cancel anytime.`,
      upsell: { to: "yearly", text: [`Save $${yearSaves}`, "with yearly"] },
    },
    {
      id: "quarterly",
      label: "Quarterly",
      chip: `-${p.quarterlyOff}%`,
      price: Math.round(p.quarterly / 3),
      was: p.monthly,
      pctOff: p.quarterlyOff,
      billed: `Billed $${p.quarterly} every 3 months.`,
      save: [`Save $${quarterSaves}`, "every quarter"],
    },
    {
      id: "yearly",
      label: "Yearly",
      chip: `-${p.yearlyOff}%`,
      price: Math.floor(p.yearly / 12),
      was: p.monthly,
      pctOff: p.yearlyOff,
      billed: `Billed $${p.yearly} yearly.`,
      save: [`Save $${yearSaves}`, "a year"],
    },
  ];
}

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
/** One side of the plan: who it's for, what it does for them in one line, and the list. */
export type Audience = { title: string; intro: string; features: Feature[] };

/** What clippers get. */
export const FOR_CLIPPERS: Audience = {
  title: "For clippers",
  intro: "Clip any streamer, as much as you want.",
  features: [
    {
      label: "Unlimited clips",
      tag: "No credits",
      info: "Download as many clips as you want. Nothing is counted.",
    },
    {
      label: "Every whitelisted streamer",
      info: "Every streamer who signed up to be clipped, in one list.",
    },
    {
      label: "Clipped the second it happens",
      info: "Moments are cut while the stream is still live, so you post first.",
    },
    {
      label: "Alerts when they go live",
      info: "A ping the second a streamer you follow goes live.",
    },
    {
      label: "Captions, vertical or landscape",
      info: "Captions built in. Vertical 9:16 for TikTok, Shorts and Reels; landscape 16:9 for X and YouTube.",
    },
    {
      label: "Earn on every 1,000 views",
      info: "Join a campaign, post its clips, and get paid on every 1,000 views they get.",
    },
  ],
};

/** What streamers get. */
export const FOR_STREAMERS: Audience = {
  title: "For streamers",
  intro: "Get clipped live and posted everywhere.",
  features: [
    {
      label: "Every stream clipped live",
      info: "No caps: every stream is clipped while you're still live, not the next day.",
    },
    {
      label: "Clippers find you in the app",
      info: "You're whitelisted, so clippers can browse you and pick your clips to post.",
    },
    {
      label: "Posted on every platform",
      info: "TikTok, YouTube Shorts, Instagram Reels and X. Clippers post on their own accounts, so you reach new audiences.",
    },
    { label: "Listed next to the biggest streamers" },
    { label: "Kick and Twitch", info: "Connect the channel you stream on. More platforms soon." },
    {
      label: "Nothing to install",
      info: "No bot, no software, no overlay. Just go live.",
    },
  ],
};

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
