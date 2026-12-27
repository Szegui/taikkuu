import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { createSession, verifyPassword, sessionCookieOptions, SESSION_COOKIE } from "@/lib/auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");

  if (!email || !password) {
    return NextResponse.json({ error: "Please enter your email and password." }, { status: 400 });
  }

  const db = getDb();
  const [{ failures }] = await db.sql`
    SELECT COUNT(*)::int AS failures FROM login_failures
    WHERE email = ${email} AND created_at > NOW() - INTERVAL '15 minutes'
  `;
  if (failures >= 10) {
    return NextResponse.json({ error: "Too many tries. Please wait 15 minutes and try again." }, { status: 429 });
  }

  const rows = await db.sql`SELECT id, email, password_hash, display_name FROM users WHERE email = ${email}`;
  const user = rows[0];

  if (!user || !(await verifyPassword(password, user.password_hash))) {
    await db.sql`INSERT INTO login_failures (email) VALUES (${email})`;
    return NextResponse.json({ error: "Incorrect email or password." }, { status: 401 });
  }

  await db.sql`DELETE FROM login_failures WHERE email = ${email}`;
  const { token, expiresAt } = await createSession(user.id);
  const res = NextResponse.json({
    user: { id: user.id, email: user.email, displayName: user.display_name },
  });
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(expiresAt));
  return res;
}
