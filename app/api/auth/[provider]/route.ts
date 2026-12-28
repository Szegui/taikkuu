import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { OAUTH_COOKIE, oauthCookieOptions } from "@/lib/auth";
import { siteOrigin } from "@/lib/origin";
import { isConfigured, isProvider, signInUrl } from "@/lib/providers";

/** Sends the person to Google or Facebook to sign in. */
export async function GET(req: Request, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  const origin = await siteOrigin();
  if (!isProvider(provider) || !isConfigured(provider)) return NextResponse.redirect(`${origin}/login`);

  const state = randomBytes(24).toString("base64url");
  const verifier = randomBytes(32).toString("base64url");
  const to = new URL(req.url).searchParams.get("to") === "new" ? "new" : "list";

  const res = NextResponse.redirect(signInUrl(provider, `${origin}/api/auth/${provider}/callback`, state, verifier));
  res.cookies.set(OAUTH_COOKIE, [provider, state, verifier, to].join("."), oauthCookieOptions());
  return res;
}
