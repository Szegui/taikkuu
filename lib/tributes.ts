import { randomBytes } from "crypto";
import { getDb } from "./db";

export type Tribute = {
  id: string;
  organiser_id: string;
  organiser_name: string;
  recipient_name: string;
  occasion: string;
  give_on: string | null;
  invite_token: string;
  gift_token: string;
  given_at: Date | null;
};

export type Answer = { prompt: string; text: string };

export type Contribution = {
  id: string;
  tribute_id: string;
  author_name: string;
  relation: string;
  answers: Answer[];
  status: "waiting" | "included" | "left_out";
  photo_id: string | null;
  voice_id: string | null;
  /** The letter from the person who started it, as opposed to someone they invited. */
  by_organiser: boolean;
};

export type TributeSummary = Tribute & { waiting: number };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string) {
  return UUID.test(value);
}

/** 128 random bits: these links are the only key to private words. */
export function newToken() {
  return randomBytes(16).toString("base64url");
}

export async function listTributes(organiserId: string): Promise<TributeSummary[]> {
  const rows = await getDb().sql`
    SELECT t.*, t.give_on::text AS give_on, u.display_name AS organiser_name,
      (SELECT COUNT(*)::int FROM contributions c WHERE c.tribute_id = t.id AND c.status = 'waiting') AS waiting
    FROM tributes t JOIN users u ON u.id = t.organiser_id
    WHERE t.organiser_id = ${organiserId}
    ORDER BY t.created_at DESC
  `;
  return rows as TributeSummary[];
}

/** A tribute, only if this person organises it. */
export async function getOwnTribute(id: string, organiserId: string): Promise<Tribute | null> {
  if (!isUuid(id)) return null;
  const rows = await getDb().sql`
    SELECT t.*, t.give_on::text AS give_on, u.display_name AS organiser_name
    FROM tributes t JOIN users u ON u.id = t.organiser_id
    WHERE t.id = ${id} AND t.organiser_id = ${organiserId}
  `;
  return (rows[0] as Tribute) ?? null;
}

export async function getTributeByInvite(token: string): Promise<Tribute | null> {
  const rows = await getDb().sql`
    SELECT t.*, t.give_on::text AS give_on, u.display_name AS organiser_name
    FROM tributes t JOIN users u ON u.id = t.organiser_id
    WHERE t.invite_token = ${token}
  `;
  return (rows[0] as Tribute) ?? null;
}

export async function getTributeByGift(token: string): Promise<Tribute | null> {
  const rows = await getDb().sql`
    SELECT t.*, t.give_on::text AS give_on, u.display_name AS organiser_name
    FROM tributes t JOIN users u ON u.id = t.organiser_id
    WHERE t.gift_token = ${token}
  `;
  return (rows[0] as Tribute) ?? null;
}

export async function listContributions(tributeId: string): Promise<Contribution[]> {
  const rows = await getDb().sql`
    SELECT c.id, c.tribute_id, c.author_name, c.relation, c.answers, c.status, c.by_organiser,
      (SELECT m.id FROM contribution_media m WHERE m.contribution_id = c.id AND m.kind = 'photo') AS photo_id,
      (SELECT m.id FROM contribution_media m WHERE m.contribution_id = c.id AND m.kind = 'voice') AS voice_id
    FROM contributions c
    WHERE c.tribute_id = ${tributeId}
    ORDER BY c.by_organiser DESC, c.position, c.created_at, c.id
  `;
  return rows as Contribution[];
}

export async function getContributionByKey(
  key: string,
): Promise<(Contribution & { recipient_name: string; organiser_name: string }) | null> {
  const rows = await getDb().sql`
    SELECT c.id, c.tribute_id, c.author_name, c.relation, c.answers, c.status, c.by_organiser,
      t.recipient_name, u.display_name AS organiser_name,
      (SELECT m.id FROM contribution_media m WHERE m.contribution_id = c.id AND m.kind = 'photo') AS photo_id,
      (SELECT m.id FROM contribution_media m WHERE m.contribution_id = c.id AND m.kind = 'voice') AS voice_id
    FROM contributions c
    JOIN tributes t ON t.id = c.tribute_id
    JOIN users u ON u.id = t.organiser_id
    WHERE c.edit_token = ${key}
  `;
  return (rows[0] as Contribution & { recipient_name: string; organiser_name: string }) ?? null;
}

export function formatDate(isoDate: string) {
  return new Intl.DateTimeFormat("en-CA", { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(`${isoDate}T00:00:00Z`),
  );
}
