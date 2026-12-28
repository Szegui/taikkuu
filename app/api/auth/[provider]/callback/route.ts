import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  createSession,
  findOrCreateUser,
  OAUTH_COOKIE,
  oauthCookieOptions,
  SESSION_COOKIE,
  sessionCookieOptions,
} from "@/lib/auth";
import { siteOrigin } from "@/lib/origin";
import { fetchProfile, isConfigured, isProvider } from "@/lib/providers";

/** Google or Facebook sends the person back here after they sign in. */
export async function GET(req: Request, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  const origin = await siteOrigin();
  const query = new URL(req.url).searchParams;
  const [startedWith, state, verifier, to] = ((await cookies()).get(OAUTH_COOKIE)?.value ?? "").split(".");

  function finish(path: string) {
    const res = NextResponse.redirect(`${origin}${path}`);
    res.cookies.set(OAUTH_COOKIE, "", { ...oauthCookieOptions(), maxAge: 0 });
    return res;
  }

  if (!isProvider(provider) || !isConfigured(provider)) return finish("/login");
  if (query.get("error") === "access_denied") return finish("/login?problem=cancelled");

  // The state proves this sign-in was started here, in this same browser.
  const code = query.get("code");
  if (!code || !state || startedWith !== provider || query.get("state") !== state) {
    return finish("/login?problem=failed");
  }

  let userId: string | null;
  try {
    const profile = await fetchProfile(provider, code, `${origin}/api/auth/${provider}/callback`, verifier);
    userId = await findOrCreateUser(provider, profile);
  } catch (error) {
    console.error("Sign-in failed:", error);
    return finish("/login?problem=failed");
  }
  if (!userId) return finish("/login?problem=other-account");

  const { token, expiresAt } = await createSession(userId);
  const res = finish(to === "new" ? "/tributes/new" : "/tributes");
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(expiresAt));
  return res;
}
