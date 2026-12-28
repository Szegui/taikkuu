import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { LIMITS } from "@/lib/limits";
import { getOwnTribute, listContributions, newToken } from "@/lib/tributes";
import { fail, readUpload } from "@/lib/uploads";

/** Saves the writer's own letter: a new one, or changes to the one named by `tributeId`. */
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return fail("You’ve been signed out. Copy your words somewhere safe, then sign in again.", 401);

  const upload = await readUpload(req);
  if (upload instanceof Response) return upload;
  const { form, media } = upload;
  const field = (name: string) => String(form.get(name) ?? "").trim();

  const recipientName = field("recipientName");
  const signature = field("signature");
  const text = field("text");
  if (!recipientName) return fail("Please say who it’s for.");
  if (!signature) return fail("Please sign it with your name.");
  if (recipientName.length > LIMITS.name || signature.length > LIMITS.name) {
    return fail(`Please keep names under ${LIMITS.name} characters.`);
  }
  if (text.length > LIMITS.letter) return fail(`Please keep your letter under ${LIMITS.letter} characters.`);

  const tribute = form.has("tributeId") ? await getOwnTribute(field("tributeId"), user.id) : null;
  if (form.has("tributeId") && !tribute) return fail("We couldn’t find this letter. It may have been deleted.", 404);
  const old = tribute && (await listContributions(tribute.id)).find((c) => c.by_organiser);

  // A photo or recording already saved stays unless it was removed or replaced.
  const dropped = (["photo", "voice"] as const).filter(
    (kind) => field(`keep-${kind}`) !== "yes" || media.some((m) => m.kind === kind),
  );
  const hasVoice = media.some((m) => m.kind === "voice") || (!!old?.voice_id && !dropped.includes("voice"));
  if (!text && !hasVoice) return fail("Please write a few words or record your voice.");

  const client = await getDb().pool.connect();
  try {
    await client.query("BEGIN");
    let tributeId = tribute?.id;
    if (tributeId) {
      await client.query("UPDATE tributes SET recipient_name = $1 WHERE id = $2", [recipientName, tributeId]);
    } else {
      const { rows } = await client.query(
        `INSERT INTO tributes (organiser_id, recipient_name, invite_token, gift_token)
         SELECT $1, $2, $3, $4 FROM tributes WHERE organiser_id = $1 HAVING COUNT(*) < $5
         RETURNING id`,
        [user.id, recipientName, newToken(), newToken(), LIMITS.tributesPerOrganiser],
      );
      if (rows.length === 0) {
        await client.query("ROLLBACK");
        return fail("You’ve reached the number of letters one account can hold.", 409);
      }
      tributeId = rows[0].id as string;
    }

    const { rows } = await client.query(
      `INSERT INTO contributions (tribute_id, edit_token, author_name, answers, status, by_organiser)
       VALUES ($1, $2, $3, $4::jsonb, 'included', TRUE)
       ON CONFLICT (tribute_id) WHERE by_organiser
       DO UPDATE SET author_name = EXCLUDED.author_name, answers = EXCLUDED.answers
       RETURNING id`,
      [tributeId, newToken(), signature, JSON.stringify(text ? [{ prompt: "", text }] : [])],
    );
    await client.query("DELETE FROM contribution_media WHERE contribution_id = $1 AND kind = ANY($2)", [
      rows[0].id,
      dropped,
    ]);
    for (const m of media) {
      await client.query(
        "INSERT INTO contribution_media (contribution_id, kind, content_type, data) VALUES ($1, $2, $3, $4)",
        [rows[0].id, m.kind, m.type, m.data],
      );
    }
    await client.query("COMMIT");
    return Response.json({ id: tributeId }, { status: tribute ? 200 : 201 });
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
