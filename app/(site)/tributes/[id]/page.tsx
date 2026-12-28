import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import ActionForm from "@/components/ActionForm";
import CopyBox from "@/components/CopyBox";
import MessageBody from "@/components/MessageBody";
import {
  deleteTribute,
  giveTribute,
  moveContribution,
  setContributionStatus,
  takeBackTribute,
  updateOccasion,
} from "@/lib/actions";
import { getSessionUser } from "@/lib/auth";
import { LIMITS } from "@/lib/limits";
import { siteOrigin } from "@/lib/origin";
import { formatDate, getOwnTribute, listContributions, type Contribution, type Tribute } from "@/lib/tributes";

export const metadata: Metadata = { title: "Your letter" };

function invitation(tribute: Tribute, link: string) {
  const occasion = tribute.occasion ? ` (${tribute.occasion})` : "";
  const date = tribute.give_on ? ` I plan to share it on ${formatDate(tribute.give_on)}.` : "";
  return `Hi! I’m writing to ${tribute.recipient_name}${occasion}, to say the things people usually save for a eulogy while they can still read them.

Would you add something? A few sentences or a short voice recording is plenty, and you don’t need an account.${date}

${link}

Please keep it a surprise!`;
}

export default async function LetterPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const tribute = await getOwnTribute((await params).id, user.id);
  if (!tribute) notFound();

  const [contributions, origin] = await Promise.all([listContributions(tribute.id), siteOrigin()]);
  const letter = contributions.find((c) => c.by_organiser);
  const others = contributions.filter((c) => !c.by_organiser);
  const waiting = others.filter((c) => c.status === "waiting");
  const included = others.filter((c) => c.status === "included");
  const leftOut = others.filter((c) => c.status === "left_out");
  const name = tribute.recipient_name;

  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="font-display text-4xl leading-tight break-words">Your letter to {name}</h1>

      {letter ? (
        <section className="mt-6 border-y border-rule pt-2 pb-7">
          <MessageBody contribution={letter} />
          <p className="mt-5 font-display text-xl">{letter.author_name}</p>
          <Link href={`/tributes/${tribute.id}/write`} className="btn btn-quiet btn-small mt-6">
            Change it
          </Link>
        </section>
      ) : (
        <section className="mt-6">
          <p className="text-lg">You haven’t written yours yet.</p>
          <Link href={`/tributes/${tribute.id}/write`} className="btn btn-main mt-4">
            Write your letter
          </Link>
        </section>
      )}

      {(letter || included.length > 0) && (
        <section className="mt-10 rounded-lg bg-marigold-soft p-5 sm:p-8">
          {tribute.given_at ? (
            <>
              <h2 className="font-display text-2xl">{name} can read it now</h2>
              <p className="mt-2 mb-4">Send {name} this private link, or open it together.</p>
              <CopyBox label="Copy the link" text={`${origin}/for/${tribute.gift_token}`} />
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={`/for/${tribute.gift_token}`} className="btn btn-quiet">
                  Open it
                </Link>
                <form action={takeBackTribute}>
                  <input type="hidden" name="tributeId" value={tribute.id} />
                  <button className="btn btn-quiet">Turn the link off</button>
                </form>
              </div>
            </>
          ) : (
            <>
              <h2 className="font-display text-2xl">Share it with {name}</h2>
              <p className="mt-2">
                You’ll get a private link to send however you like: a text, an email, a card. Nothing is sent for you.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <form action={giveTribute}>
                  <input type="hidden" name="tributeId" value={tribute.id} />
                  <button className="btn btn-main">Get the link</button>
                </form>
                <Link href={`/tributes/${tribute.id}/preview`} className="btn btn-quiet">
                  See it as {name} will
                </Link>
              </div>
            </>
          )}
        </section>
      )}

      {waiting.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display text-2xl">New messages to read ({waiting.length})</h2>
          <p className="mt-1 text-plum-soft">{name} won’t see these unless you include them.</p>
          <MessageList items={waiting} tribute={tribute} />
        </section>
      )}

      {included.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display text-2xl">Added after your letter ({included.length})</h2>
          <MessageList items={included} tribute={tribute} ordered />
        </section>
      )}

      {leftOut.length > 0 && (
        <details className="mt-10">
          <summary className="cursor-pointer font-semibold">Left out ({leftOut.length})</summary>
          <MessageList items={leftOut} tribute={tribute} />
        </details>
      )}

      <details className="mt-14 border-t border-rule pt-6">
        <summary className="cursor-pointer font-semibold">Ask someone else to add a few words</summary>
        <p className="mt-4 mb-4">
          Send them this invitation. You read what they write first. Leave {name} out of it: anyone with the link can see
          who it’s for.
        </p>
        <CopyBox label="Copy the invitation" multiline text={invitation(tribute, `${origin}/t/${tribute.invite_token}`)} />
        <div className="mt-8">
          <ActionForm action={updateOccasion} submitLabel="Add to the invitation" savedMessage="Added">
            <input type="hidden" name="tributeId" value={tribute.id} />
            <label className="flex flex-col gap-1.5">
              <span className="font-semibold">
                Is there an occasion? <span className="font-normal text-plum-soft">(optional)</span>
              </span>
              <input
                name="occasion"
                maxLength={LIMITS.occasion}
                defaultValue={tribute.occasion}
                placeholder="80th birthday"
                className="field"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-semibold">
                When will you share it? <span className="font-normal text-plum-soft">(optional)</span>
              </span>
              <input name="giveOn" type="date" defaultValue={tribute.give_on ?? ""} className="field sm:max-w-60" />
            </label>
          </ActionForm>
        </div>
      </details>

      <details className="mt-6 border-t border-rule pt-6">
        <summary className="cursor-pointer font-semibold">Delete this letter</summary>
        <p className="mt-4">
          This removes everything written, recorded or attached for {name}. It can’t be undone, so print a copy first if
          you might want one.
        </p>
        <form action={deleteTribute} className="mt-4">
          <input type="hidden" name="tributeId" value={tribute.id} />
          <button className="btn border-pen text-pen hover:bg-pen hover:text-page">Delete it for good</button>
        </form>
      </details>
    </div>
  );
}

function MessageList({ items, tribute, ordered }: { items: Contribution[]; tribute: Tribute; ordered?: boolean }) {
  return (
    <ul className="mt-5 divide-y divide-rule border-y border-rule">
      {items.map((c, i) => (
        <li key={c.id} className="py-7">
          <h3 className="text-lg font-semibold">
            {c.author_name}
            {c.relation && <span className="font-normal text-plum-soft">, {c.relation}</span>}
          </h3>
          <MessageBody contribution={c} />
          <div className="mt-5 flex flex-wrap gap-2">
            {c.status !== "included" && <StatusButton c={c} tribute={tribute} status="included" label="Include" main />}
            {c.status !== "left_out" && <StatusButton c={c} tribute={tribute} status="left_out" label="Leave out" />}
            {ordered && i > 0 && <MoveButton c={c} tribute={tribute} direction="up" />}
            {ordered && i < items.length - 1 && <MoveButton c={c} tribute={tribute} direction="down" />}
          </div>
        </li>
      ))}
    </ul>
  );
}

function StatusButton(props: { c: Contribution; tribute: Tribute; status: string; label: string; main?: boolean }) {
  return (
    <form action={setContributionStatus}>
      <input type="hidden" name="tributeId" value={props.tribute.id} />
      <input type="hidden" name="contributionId" value={props.c.id} />
      <input type="hidden" name="status" value={props.status} />
      <button className={`btn btn-small ${props.main ? "btn-main" : "btn-quiet"}`}>
        {props.label}
        <span className="sr-only">: message from {props.c.author_name}</span>
      </button>
    </form>
  );
}

function MoveButton({ c, tribute, direction }: { c: Contribution; tribute: Tribute; direction: "up" | "down" }) {
  return (
    <form action={moveContribution}>
      <input type="hidden" name="tributeId" value={tribute.id} />
      <input type="hidden" name="contributionId" value={c.id} />
      <input type="hidden" name="direction" value={direction} />
      <button className="btn btn-small btn-quiet">
        Move {direction}
        <span className="sr-only">: message from {c.author_name}</span>
      </button>
    </form>
  );
}
