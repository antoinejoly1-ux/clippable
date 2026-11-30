import { NextResponse, type NextRequest } from "next/server";
import { cleanApplication, routeFor, validEmail } from "@/lib/apply";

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

// Best-effort brake per server instance: enough to blunt a script, never in a real visitor's way.
const hits = new Map<string, { n: number; t: number }>();
function tooMany(ip: string): boolean {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || now - h.t > 60_000) {
    hits.set(ip, { n: 1, t: now });
    if (hits.size > 5_000) hits.clear();
    return false;
  }
  h.n += 1;
  return h.n > 60;
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (tooMany(ip)) return NextResponse.json({ ok: false }, { status: 429 });

  const text = await request.text().catch(() => "");
  if (!text || text.length > MAX_BODY) return NextResponse.json({ ok: false }, { status: 400 });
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
    try {
      await fetch(hook, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(event),
        signal: AbortSignal.timeout(4_000),
      });
    } catch {
      console.error("[apply] webhook failed", id);
    }
  } else {
    console.log("[apply]", JSON.stringify(event));
  }

  return NextResponse.json({ ok: true, route });
}
