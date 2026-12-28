import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { getDb } from "./db";
import type { Profile, Provider } from "./providers";

export const SESSION_COOKIE = "taikkuu_session";
const SESSION_DURATION_DAYS = 30;

export type SessionUser = {
  id: string;
  email: string | null;
  display_name: string;
};

/**
 * Finds or creates the account behind a Google or Facebook sign-in.
 * Returns null when the email belongs to an account we can't safely connect.
 */
export async function findOrCreateUser(provider: Provider, profile: Profile): Promise<string | null> {
  const client = await getDb().pool.connect();
  try {
    await client.query("BEGIN");
    // Two sign-ins at the same moment must not create two accounts.
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [profile.email ?? `${provider}:${profile.subject}`]);

    const known = await client.query("SELECT user_id FROM user_identities WHERE provider = $1 AND subject = $2", [
      provider,
      profile.subject,
    ]);
    let userId: string | undefined = known.rows[0]?.user_id;

    if (!userId) {
      const sameEmail = profile.email
        ? await client.query(
            `SELECT u.id, EXISTS (SELECT 1 FROM user_identities i WHERE i.user_id = u.id AND i.provider = $2) AS taken
             FROM users u WHERE u.email = $1`,
            [profile.email, provider],
          )
        : { rows: [] };
      const existing = sameEmail.rows[0];

      if (existing) {
        if (!profile.emailVerified || existing.taken) {
          await client.query("ROLLBACK");
          return null;
        }
        // Earlier sign-ups never proved they owned their email, so the proven
        // owner takes the account over and every older way in is closed.
        userId = existing.id as string;
        await client.query("UPDATE users SET password_hash = NULL WHERE id = $1 AND password_hash IS NOT NULL", [userId]);
        await client.query("DELETE FROM sessions WHERE user_id = $1", [userId]);
      } else {
        const created = await client.query("INSERT INTO users (email, display_name) VALUES ($1, $2) RETURNING id", [
          profile.email,
          profile.name.trim().slice(0, 80) || "Someone",
        ]);
        userId = created.rows[0].id as string;
      }
      await client.query("INSERT INTO user_identities (provider, subject, user_id) VALUES ($1, $2, $3)", [
        provider,
        profile.subject,
        userId,
      ]);
    }
    await client.query("COMMIT");
    return userId;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function createSession(userId: string) {
  const db = getDb();
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DURATION_DAYS * 24 * 60 * 60 * 1000);
  await db.sql`INSERT INTO sessions (token, user_id, expires_at) VALUES (${token}, ${userId}, ${expiresAt.toISOString()})`;
  return { token, expiresAt };
}

export async function destroySession(token: string) {
  const db = getDb();
  await db.sql`DELETE FROM sessions WHERE token = ${token}`;
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const db = getDb();
  const rows = await db.sql`
    SELECT u.id, u.email, u.display_name
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token = ${token} AND s.expires_at > NOW()
  `;
  return (rows[0] as SessionUser) ?? null;
}

export function sessionCookieOptions(expiresAt: Date) {
  return {
    httpOnly: true as const,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    expires: expiresAt,
  };
}

/** Remembers a sign-in in progress while the person is away at Google or Facebook. */
export const OAUTH_COOKIE = "taikkuu_signing_in";

export function oauthCookieOptions() {
  return {
    httpOnly: true as const,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/api/auth",
    maxAge: 600,
  };
}
