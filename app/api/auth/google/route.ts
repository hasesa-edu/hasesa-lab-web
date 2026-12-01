import { NextRequest, NextResponse } from "next/server";
import { generateState } from "arctic";
import { safeNext, OAUTH_NEXT_COOKIE, OAUTH_STATE_COOKIE, OAUTH_VERIFIER_COOKIE } from "@/lib/auth/google";
import { pkcePair, startUrl } from "@/lib/auth/hasesa-api";

export const runtime = "nodejs";

// Starts "Continue with Google": stores state + PKCE verifier in short-lived
// cookies, then sends the browser to Hasesa Accounts (hasesa-api), which
// handles Google and sends the student back to /api/auth/callback.
export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  const state = generateState();
  const { verifier, challenge } = pkcePair();
  const url = new URL(startUrl(origin, state, challenge));

  const res = NextResponse.redirect(url);
  const cookie = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 10,
  };
  res.cookies.set(OAUTH_STATE_COOKIE, state, cookie);
  res.cookies.set(OAUTH_VERIFIER_COOKIE, verifier, cookie);
  const next = safeNext(req.nextUrl.searchParams.get("next"));
  if (next) res.cookies.set(OAUTH_NEXT_COOKIE, next, cookie);
  else res.cookies.delete(OAUTH_NEXT_COOKIE);
  return res;
}
