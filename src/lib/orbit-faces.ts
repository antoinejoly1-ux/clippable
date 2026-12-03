import type { Platform } from "@/components/platform-icons";
import { streamers } from "@/lib/streamers";

/*
 * ─────────────────────────────────────────────────────────────────────────────────────────
 *  FACES IN THE "GET DISCOVERED" ORBIT (streamer page, staging)
 * ─────────────────────────────────────────────────────────────────────────────────────────
 *
 *  One list, most important first. Every face appears exactly once.
 *  The orbit fills its rings in this order:
 *    - the first 6  → inner ring  (biggest faces, closest to "You")
 *    - the next 11  → middle ring
 *    - the rest     → outer ring  (aim for 10–16 here so the ring looks full but not crowded)
 *
 *  To CHANGE the faces, just edit ORDER below:
 *    - Move a name up or down to change its ring.
 *    - Delete a line to remove someone.
 *    - To add someone new:
 *        1. Save their channel picture as a square image at public/media/streamers/<id>.webp
 *           (256×256 is plenty; their Twitch/Kick profile picture is ideal).
 *        2. Add them to EXTRA below with their name and platform.
 *        3. Put "<id>" in ORDER where you want them.
 *    - Names already on the site (in src/lib/streamers.ts) only need their id in ORDER.
 *
 *  LIVE: ids in LIVE get a red "live" dot. Keep it to people who are really live often.
 *
 *  TODO(client): confirm each streamer is happy to be shown (the "coming soon" names especially).
 */

const ORDER = [
  // Inner ring (6)
  "n3on",
  "kaicenat",
  "ishowspeed",
  "adinross",
  "lacy",
  "plaqueboymax",
  // Middle ring (11)
  "jasontheween",
  "silky",
  "marlon",
  "adapt",
  "xqc",
  "jynxzi",
  "clavicular",
  "cuffem",
  "blueface",
  "deenthegreat",
  "rakai",
  // Outer ring (the rest)
  "ddg",
  "stableronaldo",
  "bendadonnn",
  "chrisean",
  "deshaefrost",
  "sneako",
  "jaycinco",
  "cinna",
  "agent00",
  "fanum",
  "rayasianboy",
  "tylil",
  "yonnajay",
  "caseoh",
  "joebartolozzi",
];

/** Streamers who are live right now in the picture (red dot). */
const LIVE = new Set(["n3on", "kaicenat", "lacy", "plaqueboymax"]);

/** Ring sizes: the first INNER faces go inside, the next MIDDLE in the middle, the rest outside. */
export const INNER = 6;
export const MIDDLE = 11;

type Face = {
  id: string;
  name: string;
  platform?: Extract<Platform, "kick" | "twitch" | "youtube">;
  avatar: string;
};

/**
 * Coming soon (Dec 2026 list from the client): faces shown in the orbit that aren't on the rest
 * of the site yet. Pictures are each one's own Kick or Twitch channel picture, fetched Dec 2026.
 */
const EXTRA: Face[] = [
  { id: "adinross", name: "AdinRoss", platform: "kick" },
  { id: "jasontheween", name: "jasontheween", platform: "twitch" },
  { id: "silky", name: "Silky", platform: "twitch" },
  { id: "marlon", name: "Marlon", platform: "twitch" },
  { id: "adapt", name: "Adapt", platform: "twitch" },
  { id: "xqc", name: "xQc", platform: "twitch" },
  { id: "jynxzi", name: "Jynxzi", platform: "twitch" },
  { id: "deenthegreat", name: "DeenTheGreat", platform: "kick" },
  { id: "chrisean", name: "Chrisean", platform: "kick" },
  { id: "deshaefrost", name: "DeshaeFrost", platform: "twitch" },
  { id: "sneako", name: "SNEAKO", platform: "kick" },
  { id: "jaycinco", name: "Jaycinco", platform: "twitch" },
  { id: "cinna", name: "Cinna", platform: "twitch" },
  { id: "agent00", name: "Agent00", platform: "twitch" },
  { id: "fanum", name: "Fanum", platform: "twitch" },
  { id: "rayasianboy", name: "rayasianboy", platform: "twitch" },
  { id: "tylil", name: "tylil", platform: "twitch" },
  { id: "yonnajay", name: "YonnaJay", platform: "twitch" },
  { id: "caseoh", name: "caseoh_", platform: "twitch" },
  { id: "joebartolozzi", name: "Joe_Bartolozzi", platform: "twitch" },
].map((f) => ({ ...f, avatar: `/media/streamers/${f.id}.webp` }) as Face);

const all = new Map<string, Face>([
  ...streamers.map(
    (s) => [s.id, { id: s.id, name: s.name, platform: s.platform, avatar: s.avatar }] as const,
  ),
  ...EXTRA.map((f) => [f.id, f] as const),
]);

/** The faces, in order, each once (an unknown or repeated id is skipped). */
export const orbitFaces = [...new Set(ORDER)]
  .map((id) => all.get(id))
  .filter((f): f is Face => !!f)
  .map((f) => ({ ...f, live: LIVE.has(f.id) }));

export type OrbitFace = (typeof orbitFaces)[number];
