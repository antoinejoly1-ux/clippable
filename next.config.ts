import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
const indexable = process.env.SITE_INDEXABLE === "true";

/**
 * Static CSP so pages stay statically generated and CDN-cached (fast LCP).
 * Next.js inlines its RSC payload scripts, so script-src needs 'unsafe-inline'
 * without nonces. When we add auth, forms or user data, move to a nonce-based
 * CSP in `src/proxy.ts` (see node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md).
 * Add third-party origins (analytics, video CDN, forms) here explicitly as we adopt them.
 */
// The call-booking embed on /apply/call (Cal.com, Calendly…): only its own origin may be framed.
const bookingOrigin = (() => {
  try {
    const u = new URL(process.env.BOOKING_URL ?? "");
    return u.protocol === "https:" ? u.origin : "";
  } catch {
    return "";
  }
})();

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "media-src 'self' blob:",
  "connect-src 'self'",
  "object-src 'none'",
  "script-src-attr 'none'",
  bookingOrigin ? `frame-src ${bookingOrigin}` : "frame-src 'none'",
  "worker-src 'self' blob:",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
  // Non-production deploys: crawlers may fetch pages (robots allows it) but must not index them.
  ...(indexable ? [] : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]),
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 90], // 90: the event posters
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    // Old links to the streamer side ("/?for=streamer") go to its own page.
    return [
      {
        source: "/",
        has: [{ type: "query", key: "for", value: "streamers?" }],
        destination: "/streamers",
        permanent: true,
      },
      // The brand kit's own address opens straight on the kit. Only this host; the site is untouched.
      {
        source: "/",
        has: [{ type: "host", value: "clippable-brand.vercel.app" }],
        destination: "/brand",
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      // API answers are per request: never cached by the browser or the CDN.
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
      // The brand kit is for the team, shared by link: kept out of search on every deployment,
      // the page (which also sets meta robots) and every downloadable file alike.
      ...["/brand", "/brand/:path*"].map((source) => ({
        source,
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      })),
      // Media filenames aren't content-hashed, so cache for a week and revalidate in the background.
      {
        source: "/media/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" },
        ],
      },
    ];
  },
};

export default nextConfig;
