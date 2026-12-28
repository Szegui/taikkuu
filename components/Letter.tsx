import LetterControls, { type SpokenItem } from "@/components/LetterControls";
import MessageBody from "@/components/MessageBody";
import type { Contribution, Tribute } from "@/lib/tributes";

/** The letter, as the person it's for sees it, with anything others added below it. */
export default function Letter({
  tribute,
  contributions,
  access = "",
}: {
  tribute: Tribute;
  contributions: Contribution[];
  access?: string;
}) {
  const included = contributions.filter((c) => c.status === "included");
  const letter = included.find((c) => c.by_organiser);
  const others = included.filter((c) => !c.by_organiser);
  const writer = letter?.author_name ?? tribute.organiser_name;
  const spoken: SpokenItem[] = included.flatMap((c) => [
    ...(c.by_organiser ? [] : [{ say: `From ${c.author_name}${c.relation ? `, ${c.relation}` : ""}.` }]),
    ...c.answers.map((a) => ({ say: a.text })),
    ...(c.voice_id ? [{ play: `/api/media/${c.voice_id}${access}` }] : []),
  ]);

  return (
    <article>
      <header className="print-plain flex min-h-[70svh] flex-col justify-center bg-marigold px-5 py-16 sm:px-8">
        <div className="mx-auto w-full max-w-3xl">
          {tribute.occasion && <p className="text-xl">{tribute.occasion}</p>}
          <h1 className="mt-3 font-display text-5xl leading-[1.1] break-words sm:text-8xl">For {tribute.recipient_name}</h1>
          <p className="mt-7 max-w-xl text-2xl leading-snug">
            People usually save these words for a eulogy. {writer} wants you to read them now.
          </p>
          <LetterControls items={spoken} />
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
        {letter && (
          <section className="pb-14">
            <MessageBody contribution={letter} access={access} large />
            <p className="mt-8 font-display text-3xl break-words">{letter.author_name}</p>
          </section>
        )}
        {others.length > 0 && (
          <p className="border-t border-rule pt-10 pb-10 text-lg text-plum-soft">
            {writer} asked {others.length === 1 ? "someone else" : `${others.length} other people`} to add something too.
          </p>
        )}
        {others.map((c) => (
          <section key={c.id} className="print-together border-t border-rule py-14">
            <h2 className="font-display text-3xl break-words">{c.author_name}</h2>
            {c.relation && <p className="mt-1 text-lg text-plum-soft">{c.relation}</p>}
            <MessageBody contribution={c} access={access} large />
          </section>
        ))}
      </div>
    </article>
  );
}
