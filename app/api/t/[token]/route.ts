import { getDb } from "@/lib/db";
import { LIMITS } from "@/lib/limits";
import { promptsFor } from "@/lib/prompts";
import { getTributeByInvite, newToken, type Answer } from "@/lib/tributes";

function fail(error: string, status = 400) {
  return Response.json({ error }, { status });
}

/** Checks the file's first bytes, because the type a browser sends can't be trusted. */
function photoType(data: Buffer) {
  if (data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "image/jpeg";
  return null;
}

function voiceType(data: Buffer) {
  if (data.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))) return "audio/webm";
  if (data.subarray(4, 8).toString("latin1") === "ftyp") return "audio/mp4";
  if (data.subarray(0, 4).toString("latin1") === "OggS") return "audio/ogg";
  return null;
}

async function readFile(entry: FormDataEntryValue | null) {
  if (!(entry instanceof File) || entry.size === 0) return null;
  return Buffer.from(await entry.arrayBuffer());
}

export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const tribute = await getTributeByInvite(token);
  if (!tribute) return fail("This invitation no longer works. Please ask for a new link.", 404);

  if (Number(req.headers.get("content-length") ?? 0) > LIMITS.uploadBytes + 200_000) {
    return fail("Your photo and recording are too large together. Please use a smaller photo or a shorter recording.", 413);
  }
  const form = await req.formData().catch(() => null);
  if (!form) return fail("We couldn’t read your message. Please try again.");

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

  const [photo, voice] = await Promise.all([readFile(form.get("photo")), readFile(form.get("voice"))]);
  if ((photo?.length ?? 0) + (voice?.length ?? 0) > LIMITS.uploadBytes) {
    return fail("Your photo and recording are too large together. Please use a smaller photo or a shorter recording.", 413);
  }
  if (answers.length === 0 && !voice) return fail("Please write a few words or record your voice.");

  const media: { kind: string; type: string; data: Buffer }[] = [];
  if (photo) {
    const type = photoType(photo);
    if (!type) return fail("We couldn’t read that photo. Please try another one.");
    media.push({ kind: "photo", type, data: photo });
  }
  if (voice) {
    const type = voiceType(voice);
    if (!type) return fail("We couldn’t read that recording. Please try recording again.");
    media.push({ kind: "voice", type, data: voice });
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
      return fail("This eulogy is full. Please contact the person who invited you.", 409);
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
