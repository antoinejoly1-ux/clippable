/**
 * Streamer application: the questions, how answers are checked, and who goes where.
 * Shared by the form (client) and the /api/apply route (server).
 *
 * Routing: bigger channels book a call with the team; everyone else goes to the plan page.
 * TODO(client): confirm the thresholds.
 */
export const FOLLOWERS = ["Under 1K", "1K – 10K", "10K – 100K", "100K – 1M", "1M+"] as const;
export const VIEWERS = ["Under 50", "50 – 500", "500 – 5K", "5K+"] as const;
const BIG_FOLLOWERS = new Set<string>(["100K – 1M", "1M+"]);
const BIG_VIEWERS = new Set<string>(["500 – 5K", "5K+"]);

export type Route = "call" | "plan";
export const routeFor = (followers: string, viewers: string): Route =>
  BIG_FOLLOWERS.has(followers) || BIG_VIEWERS.has(viewers) ? "call" : "plan";

export const PLATFORMS = ["kick", "twitch", "youtube", "other"] as const;
export type StreamPlatform = (typeof PLATFORMS)[number];

export type Application = {
  platform: StreamPlatform | "";
  channel: string;
  followers: string;
  viewers: string;
  email: string;
  discord: string;
};
export const FIELDS: (keyof Application)[] = [
  "platform",
  "channel",
  "followers",
  "viewers",
  "email",
  "discord",
];

/** Keeps only known fields, as short trimmed strings with no control characters. */
export function cleanApplication(input: unknown): Application {
  const raw = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  const str = (k: string, max: number) =>
    typeof raw[k] === "string"
      ? (raw[k] as string)
          .replace(/[\u0000-\u001f\u007f]/g, " ")
          .trim()
          .slice(0, max)
      : "";
  const platform = str("platform", 10);
  const followers = str("followers", 20);
  const viewers = str("viewers", 20);
  return {
    platform: (PLATFORMS as readonly string[]).includes(platform)
      ? (platform as StreamPlatform)
      : "",
    channel: str("channel", 120),
    followers: (FOLLOWERS as readonly string[]).includes(followers) ? followers : "",
    viewers: (VIEWERS as readonly string[]).includes(viewers) ? viewers : "",
    email: str("email", 120),
    discord: str("discord", 60),
  };
}

export const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

/** What the next page needs, kept in this tab only (sessionStorage). */
export const APPLY_KEY = "clippable-apply";
export type ApplyHandoff = { route: Route; email: string; channel: string };

/** Where a channel lives, for the link field's prefix and placeholder. */
export const CHANNEL_PREFIX: Record<StreamPlatform, string> = {
  kick: "kick.com/",
  twitch: "twitch.tv/",
  youtube: "youtube.com/@",
  other: "",
};
