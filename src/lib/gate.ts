/**
 * Preview password gate. Active while SITE_PASSWORD is set (on Vercel); local dev leaves it
 * unset. On Vercel a missing password fails closed unless SITE_PUBLIC=true (the public launch).
 *
 * The cookie is "<expiry>.<signature>": an HMAC of the expiry, keyed by the password and, when
 * set, GATE_SECRET. It can't be forged or extended without them, it expires on its own, and
 * changing either key logs everyone out. The key is stretched with PBKDF2 (once per server
 * instance), so a leaked cookie can't be used to guess the password offline at any real speed.
 * Set GATE_SECRET (32+ random characters) on Vercel to make that impossible outright.
 */
export const GATE_COOKIE = "clippable_gate";
export const GATE_DAYS = 30;

const enc = new TextEncoder();
const hex = (b: ArrayBuffer) =>
  Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");

const PBKDF2_ROUNDS = 210_000;
const keys = new Map<string, Promise<CryptoKey>>();

/** The HMAC key for this password (and GATE_SECRET), derived once and then reused. */
function keyFor(password: string): Promise<CryptoKey> {
  const material = `${process.env.GATE_SECRET ?? ""}:${password}`;
  let key = keys.get(material);
  if (!key) {
    key = (async () => {
      const base = await crypto.subtle.importKey("raw", enc.encode(material), "PBKDF2", false, [
        "deriveBits",
      ]);
      const bits = await crypto.subtle.deriveBits(
        {
          name: "PBKDF2",
          hash: "SHA-256",
          salt: enc.encode("clippable-gate/v2"),
          iterations: PBKDF2_ROUNDS,
        },
        base,
        256,
      );
      return crypto.subtle.importKey("raw", bits, { name: "HMAC", hash: "SHA-256" }, false, [
        "sign",
      ]);
    })();
    keys.clear(); // only the current password's key is ever needed
    keys.set(material, key);
  }
  return key;
}

async function sign(message: string, password: string): Promise<string> {
  return hex(await crypto.subtle.sign("HMAC", await keyFor(password), enc.encode(message)));
}

/** Compares two strings in constant time (for equal lengths), so timing gives nothing away. */
export function sameString(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** A fresh cookie value, valid for GATE_DAYS. */
export async function issueToken(password: string): Promise<string> {
  const exp = String(Math.floor(Date.now() / 1000) + GATE_DAYS * 86400);
  return `${exp}.${await sign(exp, password)}`;
}

/** True when the cookie was issued with this password and hasn't expired. */
export async function validToken(token: string | undefined, password: string): Promise<boolean> {
  if (!token || token.length > 200) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || !/^\d{1,12}$/.test(exp) || Number(exp) * 1000 < Date.now()) return false;
  return sameString(sig, await sign(exp, password));
}

/** Whether the gate is on, off, or misconfigured (on Vercel without a password). */
export function gateMode(): "on" | "off" | "misconfigured" {
  if (process.env.SITE_PASSWORD) return "on";
  if (process.env.VERCEL && process.env.SITE_PUBLIC !== "true") return "misconfigured";
  return "off";
}

/**
 * Only paths on this site, so the gate can't bounce visitors elsewhere. Resolved the way a
 * browser would (which treats "\" like "/" and drops tabs), then held to this origin. The
 * result must start with exactly one slash: dot segments can turn "/.//evil.com" into
 * "//evil.com", which a browser reads as another site.
 */
export function safeNext(next: unknown): string {
  if (typeof next !== "string" || !next.startsWith("/") || next.length > 2_000) return "/";
  try {
    const base = "https://gate.invalid";
    const url = new URL(next, base);
    if (url.origin !== base || /^[/\\]{2}/.test(url.pathname)) return "/";
    return url.pathname + url.search + url.hash;
  } catch {
    return "/";
  }
}
