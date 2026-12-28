import { getDb } from "@/lib/db";
import { LIMITS } from "@/lib/limits";
import { promptsFor } from "@/lib/prompts";
import { getTributeByInvite, newToken, type Answer } from "@/lib/tributes";
import { fail, readUpload } from "@/lib/uploads";

export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const tribute = await getTributeByInvite(token);
  if (!tribute) return fail("This invitation no longer works. Please ask for a new link.", 404);

  const upload = await readUpload(req);
  if (upload instanceof Response) return upload;
  const { form, media } = upload;

  const authorName = String(form.get("authorName") ?? "").trim();
  const relation = String(form.get("relation") ?? "").trim();
  if (!authorName) return fail("Please enter your name.");
  if (authorName.length > LIMITS.name || relation.length > LIMITS.name) {
    return fail(`Please keep names under ${LIMITS.name} characters.`);
  }

  const answers: Answer[] = [];
  for (const prompt of promptsFor(tribute.recipient_name)) {
    const text = String(form.get(`answer-${prompt.id}`) ?? "").trim();
    if (text.length > LIMITS.answer) return fail(`Please keep each answer under ${LIMITS.answer} characters.`);
    if (text) answers.push({ prompt: prompt.id === "free" ? "" : prompt.question, text });
  }

  if (answers.length === 0 && !media.some((m) => m.kind === "voice")) {
    return fail("Please write a few words or record your voice.");
  }

  const editToken = newToken();
  const client = await getDb().pool.connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query(
      `INSERT INTO contributions (tribute_id, edit_token, author_name, relation, answers, position)
       SELECT $1, $2, $3, $4, $5::jsonb, COALESCE(MAX(position), 0) + 1
       FROM contributions WHERE tribute_id = $1
       HAVING COUNT(*) < $6
       RETURNING id`,
      [tribute.id, editToken, authorName, relation, JSON.stringify(answers), LIMITS.contributionsPerTribute],
    );
    if (rows.length === 0) {
      await client.query("ROLLBACK");
      return fail("This letter can’t hold any more messages. Please contact the person who invited you.", 409);
    }
    for (const m of media) {
      await client.query(
        `INSERT INTO contribution_media (contribution_id, kind, content_type, data) VALUES ($1, $2, $3, $4)`,
        [rows[0].id, m.kind, m.type, m.data],
      );
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
  return Response.json({ editKey: editToken }, { status: 201 });
}
