import EulogyControls, { type SpokenItem } from "@/components/EulogyControls";
import MessageBody from "@/components/MessageBody";
import type { Contribution, Tribute } from "@/lib/tributes";

/** The finished eulogy, as the person it's for sees it. */
export default function Eulogy({
  tribute,
  contributions,
  access = "",
}: {
  tribute: Tribute;
  contributions: Contribution[];
  access?: string;
}) {
  const included = contributions.filter((c) => c.status === "included");
  const spoken: SpokenItem[] = [
    ...(tribute.opening ? [{ say: tribute.opening }] : []),
    ...included.flatMap((c) => [
      { say: `From ${c.author_name}${c.relation ? `, ${c.relation}` : ""}.` },
      ...c.answers.map((a) => ({ say: a.text })),
      ...(c.voice_id ? [{ play: `/api/media/${c.voice_id}${access}` }] : []),
    ]),
  ];

  return (
    <article>
      <header className="print-plain flex min-h-[85svh] flex-col justify-center bg-marigold px-5 py-16 sm:px-8">
        <div className="mx-auto w-full max-w-3xl">
          {tribute.occasion && <p className="text-xl">{tribute.occasion}</p>}
          <h1 className="mt-3 font-display text-5xl leading-[1.1] break-words sm:text-8xl">For {tribute.recipient_name}</h1>
          <p className="mt-7 max-w-xl text-2xl leading-snug">
            {included.length === 1
              ? "Someone who cares about you wrote this, so you could hear it."
              : `${included.length} people who care about you wrote this, so you could hear it.`}
          </p>
          <EulogyControls items={spoken} />
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
        {tribute.opening && (
          <p className="pb-14 font-read text-2xl leading-[1.55] break-words whitespace-pre-wrap italic sm:text-[1.75rem]">
            {tribute.opening}
          </p>
        )}
        {included.map((c) => (
          <section key={c.id} className="print-together border-t border-rule py-14">
            <h2 className="font-display text-3xl break-words">{c.author_name}</h2>
            {c.relation && <p className="mt-1 text-lg text-plum-soft">{c.relation}</p>}
            <MessageBody contribution={c} access={access} large />
          </section>
        ))}
        <p className="border-t border-rule pt-10 text-lg text-plum-soft">Gathered for you by {tribute.organiser_name}.</p>
      </div>
    </article>
  );
}
