import { NextResponse, type NextRequest } from "next/server";
import { cleanApplication, routeFor, validEmail } from "@/lib/apply";
import { clientIp, rateLimiter, sameOrigin } from "@/lib/request-guard";

/*
 * Streamer applications, saved as they're typed. The form sends a "draft" whenever a field
 * changes (so a half-filled form still reaches the team) and a "submit" at the end; both
 * carry the same id, so the team can follow one applicant from first field to decision.
 *
 * Where entries go: LEADS_WEBHOOK_URL (a Zapier/Make/Slack/Sheets webhook, set on Vercel) gets
 * every event as JSON. Without it, entries are written to the server log (Vercel → Logs).
 * TODO(client): choose the destination (CRM, Sheet, Discord) and set LEADS_WEBHOOK_URL.
 */

const MAX_BODY = 4_000; // bytes; a full application is well under 1 KB

// Brake per visitor and server instance: enough to blunt a script, never in a real visitor's way
// (a full application sends a few dozen drafts at most). For a hard, shared limit add a Vercel
// Firewall rate-limit rule on /api/apply.
const perVisitor = rateLimiter({ limit: 60, windowMs: 60_000 });

const fail = (status: number) => NextResponse.json({ ok: false }, { status });

export async function POST(request: NextRequest) {
  // Only this site's own form: other sites can't post here through a visitor's browser.
  if (!sameOrigin(request)) return fail(403);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return fail(415);
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) return fail(413);
  if (perVisitor.hit(clientIp(request))) return fail(429);

  const text = await request.text().catch(() => "");
  if (!text || new TextEncoder().encode(text).length > MAX_BODY) return fail(400);
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== "object") throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  // Bots fill every field; people never see this one.
  if (typeof body.website === "string" && body.website) return NextResponse.json({ ok: true });

  const id = typeof body.id === "string" && /^[a-z0-9-]{8,40}$/i.test(body.id) ? body.id : "";
  const kind = body.kind === "submit" ? "submit" : "draft";
  const app = cleanApplication(body.fields);
  if (!id) return NextResponse.json({ ok: false }, { status: 400 });

  // A draft with nothing to follow up on isn't worth sending anywhere.
  if (kind === "draft" && !app.channel && !app.email && !app.discord)
    return NextResponse.json({ ok: true, route: null });

  const route = app.followers && app.viewers ? routeFor(app.followers, app.viewers) : null;
  if (kind === "submit" && (!app.channel || !route || !validEmail(app.email)))
    return NextResponse.json({ ok: false }, { status: 422 });

  const event = {
    type: `streamer_application.${kind}`,
    id,
    at: new Date().toISOString(),
    route,
    ...app,
  };

  const hook = process.env.LEADS_WEBHOOK_URL;
  if (hook) {
    // If the webhook is down the entry goes to the log instead, so no application is lost.
    const sent = await fetch(hook, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(event),
      signal: AbortSignal.timeout(4_000),
    })
      .then((r) => r.ok)
      .catch(() => false);
    if (!sent) console.error("[apply] webhook failed, entry:", JSON.stringify(event));
  } else {
    console.log("[apply]", JSON.stringify(event));
  }

  return NextResponse.json({ ok: true, route });
}
