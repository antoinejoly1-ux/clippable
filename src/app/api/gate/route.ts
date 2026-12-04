import { NextResponse, type NextRequest } from "next/server";
import { GATE_COOKIE, GATE_DAYS, issueToken, safeNext, sameString } from "@/lib/gate";
import { clientIp, rateLimiter, sameOrigin } from "@/lib/request-guard";

// Wrong guesses allowed per visitor before a 15-minute lockout (per server instance; add a
// Vercel Firewall rule on /api/gate for a hard, shared limit).
const misses = rateLimiter({ limit: 10, windowMs: 15 * 60_000 });

type Body = { password?: unknown; next?: unknown };

/** Reads the form in either shape; anything malformed is just an empty form, never a crash. */
async function readBody(request: NextRequest, isJson: boolean): Promise<Body> {
  try {
    if (isJson) {
      const data: unknown = await request.json();
      return data && typeof data === "object" ? (data as Body) : {};
    }
    return Object.fromEntries((await request.formData()).entries()) as Body;
  } catch {
    return {};
  }
}

/** Checks the preview password. JSON for the animated form, a redirect for plain form posts. */
export async function POST(request: NextRequest) {
  const expected = process.env.SITE_PASSWORD;
  if (!sameOrigin(request)) return new NextResponse(null, { status: 403 });
  const ip = clientIp(request);
  if (misses.blocked(ip)) return NextResponse.json({ ok: false }, { status: 429 });
  const isJson = !!request.headers.get("content-type")?.includes("application/json");
  const body = await readBody(request, isJson);
  const next = safeNext(body.next);
  const given = typeof body.password === "string" ? body.password.slice(0, 200) : "";

  // Phones capitalise the first letter and keyboards add spaces; neither should lock anyone out.
  const norm = (v: string) => v.trim().toLowerCase();
  const ok = !!expected && sameString(norm(given), norm(expected));
  if (!ok) {
    misses.hit(ip);
    // A short pause on every miss makes guessing slow.
    await new Promise((r) => setTimeout(r, 600));
    return isJson
      ? NextResponse.json({ ok: false }, { status: 401 })
      : NextResponse.redirect(
          new URL(`/gate?e=1&next=${encodeURIComponent(next)}`, request.url),
          303,
        );
  }

  const res = isJson
    ? NextResponse.json({ ok: true, next })
    : NextResponse.redirect(new URL(next, request.url), 303);
  res.cookies.set(GATE_COOKIE, await issueToken(expected), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * GATE_DAYS,
  });
  return res;
}
