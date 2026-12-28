"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getDb } from "./db";
import { getSessionUser } from "./auth";
import { LIMITS } from "./limits";
import { getContributionByKey, getOwnTribute, isUuid, listContributions, newToken } from "./tributes";

export type FormState = { error?: string; saved?: boolean };

function text(formData: FormData, name: string) {
  return String(formData.get(name) ?? "").trim();
}

async function requireUser() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

async function requireTribute(formData: FormData) {
  const user = await requireUser();
  const tribute = await getOwnTribute(text(formData, "tributeId"), user.id);
  if (!tribute) redirect("/tributes");
  return tribute;
}

function readDetails(formData: FormData) {
  const recipientName = text(formData, "recipientName");
  const occasion = text(formData, "occasion");
  const giveOn = text(formData, "giveOn");
  const opening = text(formData, "opening");

  let error: string | undefined;
  if (!recipientName) error = "Please enter the name of the person this is for.";
  else if (recipientName.length > LIMITS.name) error = `Please keep the name under ${LIMITS.name} characters.`;
  else if (occasion.length > LIMITS.occasion) error = `Please keep the occasion under ${LIMITS.occasion} characters.`;
  else if (opening.length > LIMITS.opening) error = `Please keep your opening words under ${LIMITS.opening} characters.`;
  else if (giveOn && !isDate(giveOn)) error = "Please pick a valid date, or leave it empty.";

  return { recipientName, occasion, giveOn: giveOn || null, opening, error };
}

function isDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export async function createTribute(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const d = readDetails(formData);
  if (d.error) return { error: d.error };

  const db = getDb();
  const [{ count }] = await db.sql`
    SELECT COUNT(*)::int AS count FROM tributes WHERE organiser_id = ${user.id}
  `;
  if (count >= LIMITS.tributesPerOrganiser) {
    return { error: "You’ve reached the number of eulogies one account can hold." };
  }

  const [tribute] = await db.sql`
    INSERT INTO tributes (organiser_id, recipient_name, occasion, give_on, opening, invite_token, gift_token)
    VALUES (${user.id}, ${d.recipientName}, ${d.occasion}, ${d.giveOn}, ${d.opening}, ${newToken()}, ${newToken()})
    RETURNING id
  `;
  redirect(`/tributes/${tribute.id}`);
}

export async function updateTribute(_: FormState, formData: FormData): Promise<FormState> {
  const tribute = await requireTribute(formData);
  const d = readDetails(formData);
  if (d.error) return { error: d.error };

  await getDb().sql`
    UPDATE tributes
    SET recipient_name = ${d.recipientName}, occasion = ${d.occasion}, give_on = ${d.giveOn}, opening = ${d.opening}
    WHERE id = ${tribute.id}
  `;
  revalidatePath(`/tributes/${tribute.id}`);
  return { saved: true };
}

export async function deleteTribute(formData: FormData) {
  const tribute = await requireTribute(formData);
  await getDb().sql`DELETE FROM tributes WHERE id = ${tribute.id}`;
  redirect("/tributes");
}

export async function setContributionStatus(formData: FormData) {
  const tribute = await requireTribute(formData);
  const id = text(formData, "contributionId");
  const status = text(formData, "status");
  if (!isUuid(id) || !["included", "left_out"].includes(status)) return;

  await getDb().sql`
    UPDATE contributions SET status = ${status} WHERE id = ${id} AND tribute_id = ${tribute.id}
  `;
  revalidatePath(`/tributes/${tribute.id}`);
}

export async function moveContribution(formData: FormData) {
  const tribute = await requireTribute(formData);
  const id = text(formData, "contributionId");
  const step = text(formData, "direction") === "up" ? -1 : 1;

  const all = await listContributions(tribute.id);
  const included = all.filter((c) => c.status === "included").map((c) => c.id);
  const from = included.indexOf(id);
  const to = from + step;
  if (from < 0 || to < 0 || to >= included.length) return;
  [included[from], included[to]] = [included[to], included[from]];

  await getDb().pool.query(
    `UPDATE contributions c SET position = o.position
     FROM unnest($1::uuid[]) WITH ORDINALITY AS o(id, position)
     WHERE c.id = o.id AND c.tribute_id = $2`,
    [included, tribute.id],
  );
  revalidatePath(`/tributes/${tribute.id}`);
}

export async function giveTribute(formData: FormData) {
  const tribute = await requireTribute(formData);
  await getDb().sql`
    UPDATE tributes SET given_at = NOW()
    WHERE id = ${tribute.id} AND given_at IS NULL
      AND EXISTS (SELECT 1 FROM contributions WHERE tribute_id = ${tribute.id} AND status = 'included')
  `;
  revalidatePath(`/tributes/${tribute.id}`);
}

export async function takeBackTribute(formData: FormData) {
  const tribute = await requireTribute(formData);
  await getDb().sql`UPDATE tributes SET given_at = NULL WHERE id = ${tribute.id}`;
  revalidatePath(`/tributes/${tribute.id}`);
}

export async function updateName(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const name = text(formData, "name");
  if (!name || name.length > LIMITS.name) return { error: `Please enter a name of up to ${LIMITS.name} characters.` };
  await getDb().sql`UPDATE users SET display_name = ${name} WHERE id = ${user.id}`;
  revalidatePath("/account");
  return { saved: true };
}

export async function deleteAccount() {
  const user = await requireUser();
  await getDb().sql`DELETE FROM users WHERE id = ${user.id}`;
  redirect("/");
}

/** Contributors have no account: their private link is what lets them change their words. */
export async function updateContribution(_: FormState, formData: FormData): Promise<FormState> {
  const contribution = await getContributionByKey(text(formData, "key"));
  if (!contribution) return { error: "We couldn’t find your message. It may have been deleted." };

  const texts = formData.getAll("text").map((t) => String(t).trim());
  if (texts.some((t) => t.length > LIMITS.answer)) {
    return { error: `Please keep each answer under ${LIMITS.answer} characters.` };
  }
  const answers = contribution.answers
    .map((a, i) => ({ prompt: a.prompt, text: texts[i] ?? a.text }))
    .filter((a) => a.text);
  if (answers.length === 0 && !contribution.voice_id) {
    return { error: "Please leave at least a few words, or delete your message below." };
  }

  // Changed words go back to the organiser: nothing reaches the recipient unread.
  await getDb().sql`
    UPDATE contributions SET answers = ${JSON.stringify(answers)}::jsonb, status = 'waiting'
    WHERE id = ${contribution.id}
  `;
  revalidatePath(`/my/${text(formData, "key")}`);
  return { saved: true };
}

export async function deleteContribution(formData: FormData) {
  await getDb().sql`DELETE FROM contributions WHERE edit_token = ${text(formData, "key")}`;
  redirect("/my/deleted");
}
