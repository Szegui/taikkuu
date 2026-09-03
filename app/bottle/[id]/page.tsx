import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { createClaim, reportBottle } from "@/lib/actions";
import { timeAgo } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function BottlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getSessionUser();
  const db = getDb();

  const [bottle] = await db.sql`
    SELECT id, sender_id, message, recipient_hint, status, created_at
    FROM bottles
    WHERE id = ${id}
  `;

  if (!bottle) notFound();

  const isOwner = user?.id === bottle.sender_id;
  const isPubliclyVisible = bottle.status === "floating" || isOwner;
  if (!isPubliclyVisible) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-display text-2xl text-ocean">
          This bottle isn&rsquo;t out at sea anymore
        </h1>
        <p className="mt-3 text-foreground/70">
          It has already connected with someone, or is no longer available.
        </p>
        <Link href="/sea" className="mt-6 inline-block text-tide underline">
          Back to the sea
        </Link>
      </div>
    );
  }

  let myClaim = null;
  if (user && !isOwner) {
    const rows = await db.sql`
      SELECT id, status FROM claims WHERE bottle_id = ${id} AND claimant_id = ${user.id}
    `;
    myClaim = rows[0] ?? null;
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-14 sm:px-6">
      <Link href="/sea" className="text-sm text-tide underline">
        &larr; Back to the sea
      </Link>

      <div className="paper-card mt-4 rounded-2xl p-6">
        {bottle.recipient_hint ? (
          <p className="text-xs uppercase tracking-wide text-amber-dark">
            {bottle.recipient_hint}
          </p>
        ) : null}
        <p className="mt-2 whitespace-pre-wrap leading-relaxed text-foreground/90">
          {bottle.message}
        </p>
        <p className="mt-4 text-xs text-muted">
          Set adrift {timeAgo(bottle.created_at)}
        </p>
      </div>

      <div className="mt-6">
        {isOwner ? (
          <p className="text-sm text-foreground/70">
            This is your bottle. Manage claims on it from{" "}
            <Link href="/dashboard" className="text-tide underline">
              your dashboard
            </Link>
            .
          </p>
        ) : bottle.status !== "floating" ? (
          <p className="text-sm text-foreground/70">
            This bottle is no longer available to claim.
          </p>
        ) : !user ? (
          <p className="text-sm text-foreground/70">
            <Link href={`/login?next=/bottle/${id}`} className="text-tide underline">
              Log in
            </Link>{" "}
            to claim this bottle if you think it&rsquo;s for you.
          </p>
        ) : myClaim ? (
          <p className="text-sm text-foreground/70">
            You claimed this bottle and explained why you think it&rsquo;s
            yours. The sender hasn&rsquo;t responded yet — you&rsquo;ll see it
            in{" "}
            <Link href="/dashboard" className="text-tide underline">
              your dashboard
            </Link>{" "}
            if they accept.
          </p>
        ) : (
          <form action={createClaim} className="paper-card flex flex-col gap-3 rounded-2xl p-5">
            <input type="hidden" name="bottleId" value={id} />
            <label className="flex flex-col gap-1 text-sm">
              <span className="font-medium">Why do you think this is for you?</span>
              <textarea
                name="note"
                required
                maxLength={1000}
                rows={4}
                placeholder="I think this might be from a student I had in..."
                className="rounded-lg border border-line bg-background px-3 py-2 outline-none focus:border-tide"
              />
              <span className="text-xs text-muted">
                The sender will read this note and decide whether to accept.
                Nothing is shared until they do.
              </span>
            </label>
            <button
              type="submit"
              className="self-start rounded-full bg-ocean px-5 py-2.5 font-medium text-paper hover:bg-ocean-light"
            >
              I think this is for me
            </button>
          </form>
        )}
      </div>

      {bottle.status === "floating" && (
        <details className="mt-8 text-sm text-muted">
          <summary className="cursor-pointer">Report this bottle</summary>
          <form action={reportBottle} className="mt-3 flex flex-col gap-3">
            <input type="hidden" name="bottleId" value={id} />
            <textarea
              name="reason"
              maxLength={500}
              rows={2}
              placeholder="What's wrong with this bottle? (optional)"
              className="rounded-lg border border-line bg-background px-3 py-2 outline-none focus:border-tide"
            />
            <button
              type="submit"
              className="self-start rounded-full border border-line px-4 py-2 text-foreground/80 hover:bg-black/5"
            >
              Report
            </button>
          </form>
        </details>
      )}
    </div>
  );
}
