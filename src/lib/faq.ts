/**
 * FAQ content. Rendered on the page and as FAQPage JSON-LD from this one list, so they can't drift.
 * Wording from the client's review (Dec 2026).
 */

/** The clipper page's questions. */
export const faq: { q: string; a: string }[] = [
  {
    q: "What is Clippable?",
    a: "Clippable watches Kick and Twitch streams in real time, turning viral moments into ready-to-post clips for TikTok, YouTube Shorts, Instagram, and X.",
  },
  {
    q: "How much can clippers earn?",
    a: "Top streamers can pay up to $75 per 100K views through their campaigns, plus creator earnings from X, YouTube, TikTok, and Facebook.",
  },
  {
    q: "How much does it cost for a clipper?",
    a: "Check out the pricing tab for available plans and pricing details.",
  },
  {
    q: "How do I get paid?",
    a: "Join 100+ streamer campaigns provided by Clippable, plus creator earnings from X, YouTube, TikTok, and Facebook.",
  },
  {
    q: "Do I need followers to start?",
    a: "Anyone can become a clipper. No requirements to get started.",
  },
  {
    q: "Can I clip more than one streamer?",
    a: "Yes. Follow as many streamers as you like, and Clippable clips each of them whenever they go live.",
  },
  {
    q: "Which platforms can I post to?",
    a: "TikTok, YouTube Shorts, Instagram Reels and X. Clips can be cut to any aspect ratio, so they fit every platform.",
  },
];

/** The streamer page's questions: plain language, for someone deciding whether to apply. */
export const streamerFaq: { q: string; a: string }[] = [
  {
    q: "What does Clippable do for me?",
    a: "Clippable captures your best moments as you stream, delivering ready-to-post clips to your clippers across all platforms.",
  },
  {
    q: "Do I need to install anything?",
    a: "No, once you're whitelisted, you're all set. Go live on Kick or Twitch as usual. No downloads, no chat bots, no overlays.",
  },
  {
    q: "Who posts my clips?",
    a: "Clippers. Once you're whitelisted, you become a featured creator in the Clippable portal, where clippers can share your best moments across all platforms.",
  },
  {
    q: "How much does it cost for a streamer?",
    a: "Once you apply to become a whitelisted creator, our team will reach out with pricing and next steps.",
  },
  {
    q: "Where do you clip from?",
    a: "Kick and Twitch.",
  },
  {
    q: "How do I get started?",
    a: 'Hit "Apply as a streamer", tell us where you stream and roughly how big your channel is, then create your account with your email. It takes about a minute.',
  },
];
