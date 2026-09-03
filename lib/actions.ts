"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getDb } from "./db";
import { getSessionUser } from "./auth";

const MESSAGE_MAX = 4000;
const HINT_MAX = 300;
const NOTE_MAX = 1000;
const REASON_MAX = 500;

export async function createBottle(formData: FormData) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const message = String(formData.get("message") || "").trim();
  const recipientHint = String(formData.get("recipientHint") || "").trim();

  if (!message) {
    throw new Error("Please write your thank-you message.");
  }
  if (message.length > MESSAGE_MAX) {
    throw new Error(`Your message is too long (max ${MESSAGE_MAX} characters).`);
  }
  if (recipientHint.length > HINT_MAX) {
    throw new Error(`The hint is too long (max ${HINT_MAX} characters).`);
  }

  const db = getDb();
  await db.sql`
    INSERT INTO bottles (sender_id, message, recipient_hint)
    VALUES (${user.id}, ${message}, ${recipientHint})
  `;

  revalidatePath("/dashboard");
  revalidatePath("/sea");
  redirect("/dashboard");
}

export async function createClaim(formData: FormData) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const bottleId = String(formData.get("bottleId") || "");
  const note = String(formData.get("note") || "").trim();

  if (!bottleId) throw new Error("Missing bottle.");
  if (!note) throw new Error("Please explain why you think this bottle is for you.");
  if (note.length > NOTE_MAX) {
    throw new Error(`Your note is too long (max ${NOTE_MAX} characters).`);
  }

  const db = getDb();
  const [bottle] = await db.sql`
    SELECT id, sender_id, status FROM bottles WHERE id = ${bottleId}
  `;
  if (!bottle || bottle.status !== "floating") {
    throw new Error("This bottle is no longer available to claim.");
  }
  if (bottle.sender_id === user.id) {
    throw new Error("You can't claim your own bottle.");
  }

  const existing = await db.sql`
    SELECT id FROM claims WHERE bottle_id = ${bottleId} AND claimant_id = ${user.id}
  `;
  if (existing.length > 0) {
    redirect(`/bottle/${bottleId}`);
  }

  await db.sql`
    INSERT INTO claims (bottle_id, claimant_id, note)
    VALUES (${bottleId}, ${user.id}, ${note})
  `;

  revalidatePath(`/bottle/${bottleId}`);
  redirect(`/bottle/${bottleId}`);
}

export async function acceptClaim(formData: FormData) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const claimId = String(formData.get("claimId") || "");

  const db = getDb();
  const [claim] = await db.sql`
    SELECT c.id, c.bottle_id, c.claimant_id, c.status, b.sender_id, b.status AS bottle_status
    FROM claims c
    JOIN bottles b ON b.id = c.bottle_id
    WHERE c.id = ${claimId}
  `;

  if (!claim || claim.sender_id !== user.id) {
    throw new Error("You can't act on this claim.");
  }
  if (claim.bottle_status !== "floating" || claim.status !== "pending") {
    throw new Error("This claim can no longer be accepted.");
  }

  const [thread] = await db.sql`
    INSERT INTO threads (bottle_id, claim_id, sender_id, claimant_id)
    VALUES (${claim.bottle_id}, ${claim.id}, ${claim.sender_id}, ${claim.claimant_id})
    RETURNING id
  `;

  await db.sql`UPDATE claims SET status = 'accepted' WHERE id = ${claim.id}`;
  await db.sql`
    UPDATE claims SET status = 'declined'
    WHERE bottle_id = ${claim.bottle_id} AND id != ${claim.id} AND status = 'pending'
  `;
  await db.sql`UPDATE bottles SET status = 'matched' WHERE id = ${claim.bottle_id}`;

  revalidatePath("/dashboard");
  revalidatePath("/sea");
  redirect(`/thread/${thread.id}`);
}

export async function declineClaim(formData: FormData) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const claimId = String(formData.get("claimId") || "");

  const db = getDb();
  const [claim] = await db.sql`
    SELECT c.id, b.sender_id
    FROM claims c
    JOIN bottles b ON b.id = c.bottle_id
    WHERE c.id = ${claimId}
  `;
  if (!claim || claim.sender_id !== user.id) {
    throw new Error("You can't act on this claim.");
  }

  await db.sql`UPDATE claims SET status = 'declined' WHERE id = ${claim.id}`;
  revalidatePath("/dashboard");
}

export async function sendMessage(formData: FormData) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const threadId = String(formData.get("threadId") || "");
  const body = String(formData.get("body") || "").trim();

  if (!body) return;
  if (body.length > MESSAGE_MAX) {
    throw new Error(`Your message is too long (max ${MESSAGE_MAX} characters).`);
  }

  const db = getDb();
  const [thread] = await db.sql`
    SELECT id, sender_id, claimant_id FROM threads WHERE id = ${threadId}
  `;
  if (!thread || (thread.sender_id !== user.id && thread.claimant_id !== user.id)) {
    throw new Error("You don't have access to this conversation.");
  }

  await db.sql`
    INSERT INTO messages (thread_id, sender_id, body)
    VALUES (${threadId}, ${user.id}, ${body})
  `;

  revalidatePath(`/thread/${threadId}`);
}

export async function reportBottle(formData: FormData) {
  const user = await getSessionUser();

  const bottleId = String(formData.get("bottleId") || "");
  const reason = String(formData.get("reason") || "").trim().slice(0, REASON_MAX);

  if (!bottleId) throw new Error("Missing bottle.");

  const db = getDb();
  await db.sql`
    INSERT INTO reports (bottle_id, reporter_id, reason)
    VALUES (${bottleId}, ${user?.id ?? null}, ${reason})
  `;
  await db.sql`
    UPDATE bottles SET status = 'reported' WHERE id = ${bottleId} AND status = 'floating'
  `;

  revalidatePath("/sea");
  revalidatePath(`/bottle/${bottleId}`);
  redirect("/sea?reported=1");
}
