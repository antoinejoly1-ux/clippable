/**
 * The streamer offer and the call booking (server only: read from Vercel env vars, so the team
 * can change them without a code change).
 *
 * TODO(client): set these on Vercel once decided:
 * - STREAMER_PLAN_PRICE    e.g. "$99"          (shown on the plan page)
 * - STREAMER_PLAN_PERIOD   e.g. "month"        (defaults to "month")
 * - STREAMER_CHECKOUT_URL  a Stripe Payment Link or checkout URL
 * - BOOKING_URL            a Cal.com or Calendly link for big channels (embedded on /apply/call)
 * Until they're set, both pages fall back to emailing the team, so nothing is ever a dead end.
 */
export const offer = {
  plan: {
    name: "Streamer plan",
    price: process.env.STREAMER_PLAN_PRICE ?? "",
    period: process.env.STREAMER_PLAN_PERIOD ?? "month",
    checkoutUrl: safeUrl(process.env.STREAMER_CHECKOUT_URL),
    features: [
      "Whitelisted: clippers find you in the app",
      "Every stream clipped in real time",
      "Clips posted to TikTok, Shorts, Reels and X",
      "Nothing to install: just go live",
    ],
  },
  bookingUrl: safeUrl(process.env.BOOKING_URL),
};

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
