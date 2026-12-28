import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { isUuid } from "@/lib/tributes";

/**
 * Photos and recordings are as private as the words. A file is served to the
 * organiser, to its contributor (?my=), or to someone holding the gift link
 * once the letter is shared and the message is included (?gift=).
 */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) return new Response("Not found", { status: 404 });

  const query = new URL(req.url).searchParams;
  const user = await getSessionUser();
  const [file] = await getDb().sql`
    SELECT m.content_type, m.data
    FROM contribution_media m
    JOIN contributions c ON c.id = m.contribution_id
    JOIN tributes t ON t.id = c.tribute_id
    WHERE m.id = ${id} AND (
      t.organiser_id = ${user?.id ?? null}::uuid
      OR c.edit_token = ${query.get("my") ?? ""}
      OR (t.gift_token = ${query.get("gift") ?? ""} AND t.given_at IS NOT NULL AND c.status = 'included')
    )
  `;
  if (!file) return new Response("Not found", { status: 404 });

  const data = new Uint8Array(file.data);
  const headers: Record<string, string> = {
    "Content-Type": file.content_type,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    "Accept-Ranges": "bytes",
  };

  // Safari only plays audio from servers that answer range requests.
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get("range") ?? "");
  if (range) {
    const start = Number(range[1]);
    const end = Math.min(range[2] ? Number(range[2]) : data.length - 1, data.length - 1);
    if (start > end) {
      return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${data.length}` } });
    }
    return new Response(data.slice(start, end + 1), {
      status: 206,
      headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${data.length}` },
    });
  }
  return new Response(data, { headers });
}
