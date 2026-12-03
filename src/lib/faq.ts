/**
 * FAQ content. Rendered on the page and as FAQPage JSON-LD from this one list, so they can't drift.
 * TODO(client): replace every "Shared with the first early-access wave." with the confirmed fact.
 */
const PENDING = "Shared with the first early-access wave.";

/** The clipper page's questions. */
export const faq: { q: string; a: string }[] = [
  {
    q: "What is Clippable?",
    a: "Clippable watches Kick and Twitch streams for you and cuts them into vertical clips while the stream is still live, ready to post to TikTok, YouTube Shorts, Instagram and X.",
  },
  {
    q: "How do clippers earn?",
    a: "Streamers run campaigns that pay per 1,000 views on the clips you post. Current campaigns pay between $0.10 and $0.75 per 1,000 views.",
  },
  {
    q: "Is Clippable free?",
    a: `Early access is free to request. ${PENDING}`,
  },
  {
    q: "How do I get paid?",
    a: PENDING,
  },
  {
    q: "Do I need followers to start?",
    a: PENDING,
  },
  {
    q: "Can I clip more than one streamer?",
    a: "Yes. Follow as many streamers as you like, and Clippable clips each of them whenever they go live.",
  },
  {
    q: "Which platforms can I post to?",
    a: "TikTok, YouTube Shorts, Instagram Reels and X. Clips can be cut to any aspect ratio, so they fit every platform.",
  },
  {
    q: "I stream. How do I get clipped?",
    a: "Start a campaign: set your rate per 1,000 views and clippers start posting your best moments. Email us to set one up during early access.",
  },
];

/**
 * The streamer page's questions: plain language, for someone deciding whether to apply.
 * TODO(client): confirm the platforms and prices here match the launch.
 */
export const streamerFaq: { q: string; a: string }[] = [
  {
    q: "What does Clippable do for me?",
    a: "We clip your streams while you're live, and clippers post the best moments on TikTok, YouTube Shorts, Instagram Reels and X. More clips out there means more people finding you.",
  },
  {
    q: "Do I need to install anything?",
    a: "No. Go live on Kick or Twitch like you always do. Nothing to download, no bot in your chat, no overlay.",
  },
  {
    q: "Who posts my clips?",
    a: "Clippers. Once you're whitelisted, you show up in the Clippable app, and clippers pick your moments to post on their own accounts.",
  },
  {
    q: "How much does it cost?",
    a: "One plan, Unlimited. During the beta it's $97 a month instead of $149, and that price stays as long as you're subscribed. Big channels can book a call with us instead.",
  },
  {
    q: "Where do you clip from?",
    a: "Kick and Twitch today. Your clips get posted on TikTok, YouTube Shorts, Instagram Reels and X.",
  },
  {
    q: "How do I get started?",
    a: 'Hit "Apply as a streamer", tell us where you stream and roughly how big your channel is, then create your account with your email. It takes about a minute.',
  },
];
