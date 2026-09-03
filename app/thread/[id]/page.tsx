import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getDb } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { sendMessage } from "@/lib/actions";
import { timeAgo } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ThreadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) redirect(`/login?next=/thread/${id}`);

  const db = getDb();
  const [thread] = await db.sql`
    SELECT t.id, t.sender_id, t.claimant_id, t.created_at, b.message AS bottle_message,
      su.display_name AS sender_name, cu.display_name AS claimant_name
    FROM threads t
    JOIN bottles b ON b.id = t.bottle_id
    JOIN users su ON su.id = t.sender_id
    JOIN users cu ON cu.id = t.claimant_id
    WHERE t.id = ${id}
  `;

  if (!thread) notFound();
  if (thread.sender_id !== user.id && thread.claimant_id !== user.id) {
    notFound();
  }

  const isSender = thread.sender_id === user.id;
  const otherName = isSender ? thread.claimant_name : thread.sender_name;

  const messages = await db.sql`
    SELECT id, sender_id, body, created_at
    FROM messages
    WHERE thread_id = ${id}
    ORDER BY created_at ASC
  `;

  return (
    <div className="mx-auto max-w-xl px-4 py-14 sm:px-6">
      <Link href="/dashboard" className="text-sm text-tide underline">
        &larr; Back to my bottles
      </Link>

      <h1 className="mt-4 font-display text-2xl text-ocean">
        Conversation with {otherName as string}
      </h1>
      <div className="paper-card mt-3 rounded-2xl p-4 text-sm text-foreground/70">
        <p className="text-xs uppercase tracking-wide text-muted">The bottle that started this</p>
        <p className="mt-1 whitespace-pre-wrap">{thread.bottle_message as string}</p>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {messages.length === 0 && (
          <p className="text-sm text-muted">
            You&rsquo;re both connected now — say hello.
          </p>
        )}
        {messages.map((message) => {
          const mine = message.sender_id === user.id;
          return (
            <div
              key={message.id as string}
              className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                mine
                  ? "self-end bg-ocean text-paper"
                  : "self-start bg-paper border border-line"
              }`}
            >
              <p className="whitespace-pre-wrap">{message.body as string}</p>
              <p className={`mt-1 text-xs ${mine ? "text-paper/70" : "text-muted"}`}>
                {timeAgo(message.created_at as string)}
              </p>
            </div>
          );
        })}
      </div>

      <form action={sendMessage} className="mt-6 flex flex-col gap-3">
        <input type="hidden" name="threadId" value={id} />
        <textarea
          name="body"
          required
          maxLength={4000}
          rows={3}
          placeholder="Write a message…"
          className="rounded-lg border border-line bg-background px-3 py-2 outline-none focus:border-tide"
        />
        <button
          type="submit"
          className="self-start rounded-full bg-ocean px-5 py-2.5 font-medium text-paper hover:bg-ocean-light"
        >
          Send
        </button>
      </form>
    </div>
  );
}
