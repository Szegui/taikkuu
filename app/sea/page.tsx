import Link from "next/link";
import { getDb } from "@/lib/db";
import { timeAgo } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function SeaPage({
  searchParams,
}: {
  searchParams: Promise<{ reported?: string }>;
}) {
  const { reported } = await searchParams;
  const db = getDb();
  const bottles = await db.sql`
    SELECT id, message, recipient_hint, created_at
    FROM bottles
    WHERE status = 'floating'
    ORDER BY created_at DESC
    LIMIT 100
  `;

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-2xl text-ocean">The sea</h1>
      <p className="mt-2 text-sm text-foreground/70">
        These bottles are floating, unclaimed. If one might be meant for you,
        open it.
      </p>
      {reported === "1" && (
        <p className="mt-4 rounded-lg bg-tide/10 px-4 py-3 text-sm text-ocean">
          Thanks for the report — this bottle has been pulled from the sea for
          review.
        </p>
      )}

      <div className="mt-8 flex flex-col gap-4">
        {bottles.length === 0 && (
          <p className="text-sm text-muted">
            No bottles are floating right now.{" "}
            <Link href="/write" className="text-tide underline">
              Write the first one.
            </Link>
          </p>
        )}
        {bottles.map((bottle) => (
          <Link
            key={bottle.id as string}
            href={`/bottle/${bottle.id}`}
            className="paper-card block rounded-2xl p-5 hover:border-tide"
          >
            {bottle.recipient_hint ? (
              <p className="text-xs uppercase tracking-wide text-amber-dark">
                {bottle.recipient_hint as string}
              </p>
            ) : null}
            <p className="mt-1 line-clamp-3 text-foreground/90">
              {bottle.message as string}
            </p>
            <p className="mt-3 text-xs text-muted">
              Set adrift {timeAgo(bottle.created_at as string)}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
