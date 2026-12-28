"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getDb } from "./db";
import { getSessionUser } from "./auth";
import { LIMITS } from "./limits";
import { getContributionByKey, getOwnTribute, isUuid, listContributions } from "./tributes";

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

function isDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** Only people who are invited to add something need these. */
export async function updateOccasion(_: FormState, formData: FormData): Promise<FormState> {
  const tribute = await requireTribute(formData);
  const occasion = text(formData, "occasion");
  const giveOn = text(formData, "giveOn");
  if (occasion.length > LIMITS.occasion) return { error: `Please keep the occasion under ${LIMITS.occasion} characters.` };
  if (giveOn && !isDate(giveOn)) return { error: "Please pick a valid date, or leave it empty." };

  await getDb().sql`
    UPDATE tributes SET occasion = ${occasion}, give_on = ${giveOn || null} WHERE id = ${tribute.id}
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
    UPDATE contributions SET status = ${status} WHERE id = ${id} AND tribute_id = ${tribute.id} AND NOT by_organiser
  `;
  revalidatePath(`/tributes/${tribute.id}`);
}

export async function moveContribution(formData: FormData) {
  const tribute = await requireTribute(formData);
  const id = text(formData, "contributionId");
  const step = text(formData, "direction") === "up" ? -1 : 1;

  const all = await listContributions(tribute.id);
  const included = all.filter((c) => c.status === "included" && !c.by_organiser).map((c) => c.id);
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
