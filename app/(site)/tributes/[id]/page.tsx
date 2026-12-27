import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import ActionForm from "@/components/ActionForm";
import CopyBox from "@/components/CopyBox";
import MessageBody from "@/components/MessageBody";
import TributeFields from "@/components/TributeFields";
import {
  deleteTribute,
  giveTribute,
  moveContribution,
  setContributionStatus,
  takeBackTribute,
  updateTribute,
} from "@/lib/actions";
import { getSessionUser } from "@/lib/auth";
import { formatDate, getOwnTribute, listContributions, type Contribution, type Tribute } from "@/lib/tributes";

export const metadata: Metadata = { title: "Organise a eulogy" };

async function siteOrigin() {
  const h = await headers();
  const host = h.get("host") ?? "";
  const proto = h.get("x-forwarded-proto")?.split(",")[0] ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

function invitation(tribute: Tribute, link: string) {
  const occasion = tribute.occasion ? ` (${tribute.occasion})` : "";
  const date = tribute.give_on ? ` I plan to give it on ${formatDate(tribute.give_on)}.` : "";
  return `Hi! I’m putting together a living eulogy for ${tribute.recipient_name}${occasion}. It’s the things we’d say about them one day, except they get to hear it now.

Would you add something? A few sentences or a short voice recording is plenty, and there are questions to help you start. You don’t need an account.${date}

${link}

Please keep it a surprise!`;
}

export default async function TributePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const tribute = await getOwnTribute((await params).id, user.id);
  if (!tribute) notFound();

  const [contributions, origin] = await Promise.all([listContributions(tribute.id), siteOrigin()]);
  const waiting = contributions.filter((c) => c.status === "waiting");
  const included = contributions.filter((c) => c.status === "included");
  const leftOut = contributions.filter((c) => c.status === "left_out");
  const name = tribute.recipient_name;

  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="font-display text-4xl leading-tight">For {name}</h1>
      {(tribute.occasion || tribute.give_on) && (
        <p className="mt-2 text-lg text-plum-soft">
          {[tribute.occasion, tribute.give_on && formatDate(tribute.give_on)].filter(Boolean).join(", ")}
        </p>
      )}

      <section className="mt-10 rounded-lg bg-marigold-soft p-5 sm:p-8">
        <h2 className="font-display text-2xl">Invite people</h2>
        <p className="mt-2 mb-4">
          Paste this into a text, an email or a group chat. Leave {name} out of it: anyone with the link can see who it’s
          for.
        </p>
        <CopyBox label="Copy the invitation" multiline text={invitation(tribute, `${origin}/t/${tribute.invite_token}`)} />
        <p className="mt-4">
          You can use it too:{" "}
          <Link href={`/t/${tribute.invite_token}`} className="link font-medium">
            add your own message
          </Link>
        </p>
      </section>

      {waiting.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display text-2xl">New messages to read ({waiting.length})</h2>
          <p className="mt-1 text-plum-soft">{name} won’t see these unless you include them.</p>
          <MessageList items={waiting} tribute={tribute} />
        </section>
      )}

      <section className="mt-14">
        <h2 className="font-display text-2xl">In the eulogy ({included.length})</h2>
        {included.length === 0 ? (
          <p className="mt-2 text-plum-soft">Messages you include will appear here, in the order {name} will read them.</p>
        ) : (
          <MessageList items={included} tribute={tribute} ordered />
        )}
      </section>

      {leftOut.length > 0 && (
        <details className="mt-10">
          <summary className="cursor-pointer font-semibold">Left out ({leftOut.length})</summary>
          <MessageList items={leftOut} tribute={tribute} />
        </details>
      )}

      <section className="mt-14 rounded-lg border-2 border-plum p-5 sm:p-8">
        <h2 className="font-display text-2xl">{tribute.given_at ? `${name} can open it now` : "Give it"}</h2>
        {tribute.given_at ? (
          <>
            <p className="mt-2 mb-4">Send {name} this private link, or open it together.</p>
            <CopyBox label="Copy the gift link" text={`${origin}/for/${tribute.gift_token}`} />
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/for/${tribute.gift_token}`} className="btn btn-quiet">
                Open the eulogy
              </Link>
              <form action={takeBackTribute}>
                <input type="hidden" name="tributeId" value={tribute.id} />
                <button className="btn btn-quiet">Turn the link off</button>
              </form>
            </div>
          </>
        ) : (
          <>
            <p className="mt-2">
              {included.length === 0
                ? "Include at least one message first."
                : `When you’re happy with it, create the private link that ${name} will open. Nothing is sent for you.`}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <form action={giveTribute}>
                <input type="hidden" name="tributeId" value={tribute.id} />
                <button className="btn btn-main" disabled={included.length === 0}>
                  Create the gift link
                </button>
              </form>
              <Link href={`/tributes/${tribute.id}/preview`} className="btn btn-quiet">
                Preview, print or read aloud
              </Link>
            </div>
          </>
        )}
      </section>

      <details className="mt-14 border-t border-rule pt-6">
        <summary className="cursor-pointer text-lg font-semibold">Change the name, date or opening words</summary>
        <div className="mt-6">
          <ActionForm action={updateTribute} submitLabel="Save changes" savedMessage="Saved">
            <input type="hidden" name="tributeId" value={tribute.id} />
            <TributeFields tribute={tribute} />
          </ActionForm>
        </div>
      </details>

      <details className="mt-6 border-t border-rule pt-6">
        <summary className="cursor-pointer text-lg font-semibold">Delete this eulogy</summary>
        <p className="mt-4">
          This removes every message, photo and recording for {name}. It can’t be undone, so print a copy first if you
          might want one.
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
