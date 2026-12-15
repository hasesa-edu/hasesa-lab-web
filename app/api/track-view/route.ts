import { NextRequest } from "next/server";
import { db, schema } from "@/lib/db/client";
import { getSession, signedInUserId } from "@/lib/auth/session";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { readJsonLimited, BODY_LIMIT } from "@/lib/http";
import { analyticsViaApi, apiBaseUrl, clientBasicAuth } from "@/lib/auth/hasesa-api";

export const runtime = "nodejs";

function newId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-6);
}

function truncate(s: string | null | undefined, max: number): string | null {
  if (!s) return null;
  return s.length > max ? s.slice(0, max) : s;
}

export async function POST(req: NextRequest) {
  // Cap analytics write rate per IP so page_views can't be flooded.
  const limit = rateLimit(`track:${clientIp(req)}`, 60, 60 * 1000);
  if (!limit.ok) return Response.json({ ok: false }, { status: 429 });

  const parsed = await readJsonLimited(req, BODY_LIMIT.tiny);
  if (!parsed.ok) return Response.json({ ok: false }, { status: parsed.status });
  const body = (parsed.data ?? {}) as { path?: string; referrer?: string };

  const path = truncate(body.path, 512);
  if (!path) return Response.json({ ok: false }, { status: 400 });

  // Don't record the admin pages themselves.
  if (path.startsWith("/admin")) return Response.json({ ok: true, skipped: "admin-path" });

  const h = req.headers;
  const country = truncate(h.get("x-vercel-ip-country"), 8);
  const region = truncate(h.get("x-vercel-ip-country-region"), 16);
  const city = truncate(h.get("x-vercel-ip-city"), 128);
  const referrer = truncate(body.referrer ?? h.get("referer"), 512);
  const userAgent = truncate(h.get("user-agent"), 512);

  const session = await getSession();
  if (analyticsViaApi()) {
    try {
      const res = await fetch(`${apiBaseUrl()}/v1/analytics/views`, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: clientBasicAuth() },
        body: JSON.stringify({ path, referrer, userAgent, country, region, city, userId: signedInUserId(session) }),
        cache: "no-store",
        // Analytics can be lost; a hung API must not hold every page view open.
        signal: AbortSignal.timeout(3_000),
      });
      if (!res.ok) throw new Error(`status ${res.status}`);
    } catch (err) {
      console.error("track-view through hasesa-api failed:", err);
      return Response.json({ ok: false }, { status: 502 });
    }
    return Response.json({ ok: true });
  }

  try {
    await db.insert(schema.pageViews).values({
      id: newId(),
      path,
      country,
      region,
      city,
      referrer,
      userAgent,
      userId: signedInUserId(session),
    });
  } catch (err) {
    console.error("track-view insert failed:", err);
    return Response.json({ ok: false }, { status: 500 });
  }

  return Response.json({ ok: true });
}
