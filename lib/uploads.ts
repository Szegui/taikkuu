import { LIMITS } from "./limits";

export type Media = { kind: "photo" | "voice"; type: string; data: Buffer };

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

export function fail(error: string, status = 400) {
  return Response.json({ error }, { status });
}

function tooLarge() {
  return fail("Your photo and recording are too large together. Please use a smaller photo or a shorter recording.", 413);
}

/** Reads a form with an optional photo and recording, or says what is wrong with it. */
export async function readUpload(req: Request): Promise<{ form: FormData; media: Media[] } | Response> {
  if (Number(req.headers.get("content-length") ?? 0) > LIMITS.uploadBytes + 200_000) return tooLarge();
  const form = await req.formData().catch(() => null);
  if (!form) return fail("We couldn’t read your words. Please try again.");

  const [photo, voice] = await Promise.all([readFile(form.get("photo")), readFile(form.get("voice"))]);
  if ((photo?.length ?? 0) + (voice?.length ?? 0) > LIMITS.uploadBytes) return tooLarge();

  const media: Media[] = [];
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
  return { form, media };
}
