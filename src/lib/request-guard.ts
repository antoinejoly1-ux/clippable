import type { NextRequest } from "next/server";

/**
 * Small guards shared by the API routes: who's asking, from where, and how often.
 */

/**
 * The visitor's IP. On Vercel `x-real-ip` is set by the platform and can't be supplied by the
 * client; `x-forwarded-for` is the fallback for other hosts (where it's only as trustworthy as
 * the proxy in front).
 */
export function clientIp(request: NextRequest): string {
  return (
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

/**
 * True unless the browser says the request came from another site. Browsers send
 * Sec-Fetch-Site (and Origin) on every POST, so a page elsewhere can't post here on a visitor's
 * behalf; non-browser clients send neither and are handled by the rate limits instead.
 */
export function sameOrigin(request: NextRequest): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return false;
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

/**
 * A fixed-window counter per key, kept in this server instance's memory. It blunts scripts
 * hitting one instance; for a hard, shared limit add a Vercel Firewall rate-limit rule on the
 * same path. Old windows are dropped as new ones arrive, and the map never grows past `max`
 * (the oldest keys go first), so it can't be flooded or reset by spraying keys.
 */
export function rateLimiter({
  limit,
  windowMs,
  max = 10_000,
}: {
  limit: number;
  windowMs: number;
  max?: number;
}) {
  const hits = new Map<string, { n: number; t: number }>();
  return {
    /** Counts one hit for `key`; true once the key is over the limit for this window. */
    hit(key: string): boolean {
      const now = Date.now();
      const h = hits.get(key);
      if (h && now - h.t <= windowMs) {
        h.n += 1;
        return h.n > limit;
      }
      hits.delete(key);
      hits.set(key, { n: 1, t: now });
      if (hits.size > max) {
        for (const [k, v] of hits) {
          if (hits.size <= max && now - v.t <= windowMs) break;
          hits.delete(k);
        }
      }
      return false;
    },
    /** Whether `key` is already over the limit, without counting a hit. */
    blocked(key: string): boolean {
      const h = hits.get(key);
      return !!h && Date.now() - h.t <= windowMs && h.n >= limit;
    },
  };
}
