import Link from "next/link";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { acceptClaim, declineClaim } from "@/lib/actions";
import { timeAgo } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/dashboard");

  const db = getDb();

  const myBottles = await db.sql`
    SELECT id, message, recipient_hint, status, created_at
    FROM bottles
    WHERE sender_id = ${user.id}
    ORDER BY created_at DESC
  `;

  const pendingClaims = await db.sql`
    SELECT c.id, c.bottle_id, c.note, c.created_at, u.display_name AS claimant_name
    FROM claims c
    JOIN bottles b ON b.id = c.bottle_id
    JOIN users u ON u.id = c.claimant_id
    WHERE b.sender_id = ${user.id} AND c.status = 'pending'
    ORDER BY c.created_at DESC
  `;

  const myClaims = await db.sql`
    SELECT c.id, c.status, c.note, c.created_at, b.id AS bottle_id, b.message AS bottle_message
    FROM claims c
    JOIN bottles b ON b.id = c.bottle_id
    WHERE c.claimant_id = ${user.id}
    ORDER BY c.created_at DESC
  `;

  const myThreads = await db.sql`
    SELECT t.id, t.created_at, t.sender_id, t.claimant_id,
      su.display_name AS sender_name, cu.display_name AS claimant_name
    FROM threads t
    JOIN users su ON su.id = t.sender_id
    JOIN users cu ON cu.id = t.claimant_id
    WHERE t.sender_id = ${user.id} OR t.claimant_id = ${user.id}
    ORDER BY t.created_at DESC
  `;

  const claimsByBottle = new Map<string, typeof pendingClaims>();
  for (const claim of pendingClaims) {
    const key = claim.bottle_id as string;
    if (!claimsByBottle.has(key)) claimsByBottle.set(key, []);
    claimsByBottle.get(key)!.push(claim);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-2xl text-ocean">My bottles</h1>
      <p className="mt-2 text-sm text-foreground/70">
        Signed in as {user.display_name}.
      </p>

      <section className="mt-8">
        <h2 className="font-display text-lg text-ocean">Bottles you&rsquo;ve sent</h2>
        <div className="mt-4 flex flex-col gap-4">
          {myBottles.length === 0 && (
            <p className="text-sm text-muted">
              You haven&rsquo;t written one yet.{" "}
              <Link href="/write" className="text-tide underline">
                Write your first thank you.
              </Link>
            </p>
          )}
          {myBottles.map((bottle) => {
            const claims = claimsByBottle.get(bottle.id as string) ?? [];
            return (
              <div key={bottle.id as string} className="paper-card rounded-2xl p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="line-clamp-2 text-sm text-foreground/90">
                    {bottle.message as string}
                  </p>
                  <span className="shrink-0 rounded-full bg-tide/10 px-2.5 py-1 text-xs capitalize text-ocean">
                    {bottle.status as string}
                  </span>
                </div>
                <p className="mt-2 text-xs text-muted">
                  Set adrift {timeAgo(bottle.created_at as string)}
                </p>

                {claims.length > 0 && (
                  <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted">
                      Claims waiting for your review
                    </p>
                    {claims.map((claim) => (
                      <div key={claim.id as string} className="rounded-lg bg-background p-3">
                        <p className="text-sm">
                          <span className="font-medium">{claim.claimant_name as string}</span>{" "}
                          thinks this bottle is for them:
                        </p>
                        <p className="mt-1 text-sm text-foreground/80">
                          &ldquo;{claim.note as string}&rdquo;
                        </p>
                        <div className="mt-3 flex gap-2">
                          <form action={acceptClaim}>
                            <input type="hidden" name="claimId" value={claim.id as string} />
                            <button className="rounded-full bg-ocean px-4 py-1.5 text-sm font-medium text-paper hover:bg-ocean-light">
                              Accept & connect
                            </button>
                          </form>
                          <form action={declineClaim}>
                            <input type="hidden" name="claimId" value={claim.id as string} />
                            <button className="rounded-full border border-line px-4 py-1.5 text-sm text-foreground/80 hover:bg-black/5">
                              Decline
                            </button>
                          </form>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-lg text-ocean">Bottles you&rsquo;ve claimed</h2>
        <div className="mt-4 flex flex-col gap-3">
          {myClaims.length === 0 && (
            <p className="text-sm text-muted">
              None yet.{" "}
              <Link href="/sea" className="text-tide underline">
                Browse the sea.
              </Link>
            </p>
          )}
          {myClaims.map((claim) => (
            <Link
              key={claim.id as string}
              href={`/bottle/${claim.bottle_id}`}
              className="paper-card block rounded-2xl p-4 hover:border-tide"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="line-clamp-1 text-sm text-foreground/90">
                  {claim.bottle_message as string}
                </p>
                <span className="shrink-0 rounded-full bg-tide/10 px-2.5 py-1 text-xs capitalize text-ocean">
                  {claim.status as string}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-lg text-ocean">Conversations</h2>
        <div className="mt-4 flex flex-col gap-3">
          {myThreads.length === 0 && (
            <p className="text-sm text-muted">
              Conversations open once a claim is accepted — none yet.
            </p>
          )}
          {myThreads.map((thread) => {
            const isSender = thread.sender_id === user.id;
            const otherName = isSender ? thread.claimant_name : thread.sender_name;
            return (
              <Link
                key={thread.id as string}
                href={`/thread/${thread.id}`}
                className="paper-card block rounded-2xl p-4 hover:border-tide"
              >
                <p className="text-sm">
                  Conversation with <span className="font-medium">{otherName as string}</span>
                </p>
                <p className="mt-1 text-xs text-muted">
                  Started {timeAgo(thread.created_at as string)}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
