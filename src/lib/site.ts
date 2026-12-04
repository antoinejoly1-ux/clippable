/**
 * Single source of truth for site-wide facts. Used by metadata, JSON-LD,
 * sitemap, robots and llms.txt so the brand entity stays consistent (AEO).
 */
const url = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000")
).replace(/\/$/, "");

// An indexable build must declare its real origin, or canonical URLs would point at a preview host.
if (process.env.SITE_INDEXABLE === "true" && !process.env.NEXT_PUBLIC_SITE_URL) {
  throw new Error("NEXT_PUBLIC_SITE_URL must be set when SITE_INDEXABLE=true");
}

// A public production site that tells search engines not to index it would quietly vanish from
// search. Launch = remove SITE_PASSWORD, set SITE_PUBLIC=true, SITE_INDEXABLE=true and
// NEXT_PUBLIC_SITE_URL, then redeploy.
if (
  process.env.VERCEL_ENV === "production" &&
  process.env.SITE_PUBLIC === "true" &&
  process.env.SITE_INDEXABLE !== "true"
) {
  throw new Error(
    "Public production build without SITE_INDEXABLE=true: set it, or keep the gate on",
  );
}

const SOCIALS = [
  { id: "instagram", label: "Instagram", url: "https://www.instagram.com/clippablenet/" },
  { id: "x", label: "X", url: "https://x.com/clippablenet" },
  { id: "youtube", label: "YouTube", url: "https://www.youtube.com/@clippablenet" },
  { id: "tiktok", label: "TikTok", url: "https://www.tiktok.com/@clippablenet" },
];

export const site = {
  name: "Clippable",
  tagline: "Turn live streams into viral clips",
  description:
    "Clippable turns Kick and Twitch streams into vertical clips while they're live. Post them to TikTok, Shorts, Reels and X and earn on every 1,000 views.",
  url,
  email: "business@clippable.net",
  // TODO(client): point these at the app once accounts exist.
  signupUrl: "/signup",
  loginUrl: "/signup",
  /** TODO(client): the Discord invite link (shown top right). */
  discordUrl: "https://discord.com/",
  locale: "en_US",
  /**
   * Facts the Terms and Privacy Policy rely on. Kept here so both documents always agree.
   * TODO(client): confirm entity, address, governing law and payout processor before launch.
   */
  legal: {
    entity: "Clippable",
    address: "", // registered address; shown in the legal pages once set
    updated: "November 28, 2026",
    governingLaw: "the State of Delaware",
    minAge: 18,
    payoutProcessor: "Stripe",
    privacyEmail: "business@clippable.net",
    copyrightEmail: "business@clippable.net",
  },
  // Only index when explicitly enabled on the production deployment.
  indexable: process.env.SITE_INDEXABLE === "true",
  /** Official profiles: footer links and Organization.sameAs. */
  socials: SOCIALS,
  sameAs: SOCIALS.map((s) => s.url) as string[],
  // Browser chrome colour: white, matching the light-only page.
  themeColor: "#FFFFFF",
} as const;

/** The X handle, from the X profile above (for Twitter/X cards). */
export const xHandle = `@${SOCIALS.find((x) => x.id === "x")!
  .url.split("/")
  .pop()}`;

/**
 * A page's metadata: its own title, description, canonical URL and share preview (Open Graph
 * and X), so a shared link shows that page rather than the homepage. A page's own Open Graph
 * block replaces its parent's, image included, so the share image is always named here: the
 * site's by default, or a route's own (`image`, e.g. /streamers' opengraph-image.jpg).
 */
const SHARE_IMAGE = {
  url: "/opengraph-image.jpg",
  width: 2400,
  height: 1260,
  type: "image/jpeg",
  alt: "Clippable: clips in real time. Kick and Twitch streams, clipped into ready-to-post videos while they're live.",
};

export function pageMeta({
  title,
  description,
  path,
  image,
}: {
  /** The page title; the layout's template adds " | Clippable". Omit for the homepage. */
  title?: string;
  description: string;
  path: string;
  /** A route's own share image: its URL and alt text (2400x1260 JPEG). */
  image?: { url: string; alt: string };
}) {
  const share = image ? { ...SHARE_IMAGE, ...image } : SHARE_IMAGE;
  const full = title ? `${title} | ${site.name}` : `${site.name} | ${site.tagline}`;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website" as const,
      siteName: site.name,
      locale: site.locale,
      url: path,
      title: full,
      description,
      images: [share],
    },
    twitter: {
      card: "summary_large_image" as const,
      site: xHandle,
      creator: xHandle,
      title: full,
      description,
      images: [share],
    },
  };
}
