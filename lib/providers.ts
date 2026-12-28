import { createHash, createHmac } from "crypto";

export type Provider = "google" | "facebook";

export type Profile = {
  subject: string;
  name: string;
  email: string | null;
  /** True only when the provider vouches that this person controls the address. */
  emailVerified: boolean;
};

const FACEBOOK_VERSION = "v26.0";

const KEYS: Record<Provider, [string, string]> = {
  google: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
  facebook: ["FACEBOOK_APP_ID", "FACEBOOK_APP_SECRET"],
};

function credentials(provider: Provider) {
  const [idName, secretName] = KEYS[provider];
  const id = process.env[idName]?.trim();
  const secret = process.env[secretName]?.trim();
  return id && secret ? { id, secret } : null;
}

export function isProvider(value: string): value is Provider {
  return value === "google" || value === "facebook";
}

/** Only offer a sign-in button once its keys are set up. */
export function isConfigured(provider: Provider) {
  return credentials(provider) !== null;
}

export function signInUrl(provider: Provider, redirectUri: string, state: string, verifier: string) {
  const id = credentials(provider)!.id;
  if (provider === "facebook") {
    return `https://www.facebook.com/${FACEBOOK_VERSION}/dialog/oauth?${new URLSearchParams({
      client_id: id,
      redirect_uri: redirectUri,
      state,
      scope: "public_profile,email",
    })}`;
  }
  return `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({
    client_id: id,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
    prompt: "select_account",
  })}`;
}

async function getJson(provider: Provider, url: string, init?: RequestInit) {
  const res = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(10_000) });
  if (!res.ok) {
    // The provider's error text explains setup mistakes and contains no secrets of ours.
    throw new Error(`${provider} answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
  return res.json();
}

/** Swaps the one-time code from the provider for the person's name and email. */
export async function fetchProfile(
  provider: Provider,
  code: string,
  redirectUri: string,
  verifier: string,
): Promise<Profile> {
  const { id, secret } = credentials(provider)!;

  if (provider === "facebook") {
    const graph = `https://graph.facebook.com/${FACEBOOK_VERSION}`;
    const { access_token } = await getJson(
      provider,
      `${graph}/oauth/access_token?${new URLSearchParams({
        client_id: id,
        client_secret: secret,
        redirect_uri: redirectUri,
        code,
      })}`,
    );
    const me = await getJson(
      provider,
      `${graph}/me?${new URLSearchParams({
        fields: "id,name,email",
        access_token,
        appsecret_proof: createHmac("sha256", secret).update(access_token).digest("hex"),
      })}`,
    );
    return { subject: String(me.id), name: me.name ?? "", email: me.email?.toLowerCase() ?? null, emailVerified: false };
  }

  const { access_token } = await getJson(provider, "https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      client_id: id,
      client_secret: secret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
      code,
      code_verifier: verifier,
    }),
  });
  const me = await getJson(provider, "https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${access_token}` },
  });
  return {
    subject: String(me.sub),
    name: me.name ?? "",
    email: me.email?.toLowerCase() ?? null,
    emailVerified: me.email_verified === true,
  };
}
