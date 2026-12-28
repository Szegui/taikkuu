import Link from "next/link";
import { guideFor } from "@/lib/guide";

export default function Home() {
  return (
    <>
      <section className="bg-marigold">
        <div className="mx-auto max-w-6xl px-4 pt-20 pb-20 sm:px-8 sm:pt-32 sm:pb-28">
          <h1 className="max-w-5xl font-display text-[2.75rem] leading-[1.25] sm:text-7xl sm:leading-[1.2]">
            <span className="sr-only">She is the kindest person I know.</span>
            <span aria-hidden="true">
              She{" "}
              <span className="correction">
                <s>was</s>
                <ins>is</ins>
                <svg viewBox="0 0 100 30" preserveAspectRatio="none">
                  <path pathLength={1} d="M1 19 C 22 11, 44 22, 62 14 S 90 11, 99 15" />
                </svg>
              </span>{" "}
              the kindest person I know.
            </span>
          </h1>
          <div className="mt-10 max-w-xl">
            <p className="text-xl leading-relaxed">
              The nicest things we say about people often wait for the eulogy. Write yours now, to someone who can still
              read it.
            </p>
            <Link href="/tributes/new" className="btn btn-main mt-8 text-lg">
              Write to someone
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-x-16 gap-y-10 px-4 pt-20 sm:px-8 lg:grid-cols-[1fr_2fr]">
        <h2 className="font-display text-3xl leading-tight">You write. They read.</h2>
        <div>
          <ol className="divide-y divide-rule border-y border-rule">
            {[
              ["Think of someone", "A parent, a friend, a teacher, the neighbour who always waves. You don’t need an occasion."],
              ["Tell them what they mean to you", "A few honest sentences are enough. Add a photo or your voice if you like."],
              ["Send them the link", "They open a private page and read it, or listen to it. They don’t need an account."],
            ].map(([title, body], i) => (
              <li key={title} className="grid grid-cols-[2.5rem_1fr] py-6">
                <span className="font-display text-xl text-pen">{i + 1}</span>
                <div>
                  <h3 className="text-xl font-semibold">{title}</h3>
                  <p className="mt-1 max-w-prose text-plum-soft">{body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-plum-soft">Writing as a family or a team? You can ask others to add a few words.</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-8">
        <div className="rounded-lg bg-mist px-6 py-12 sm:px-14">
          <h2 className="font-display text-3xl">We’ll help you write it</h2>
          <p className="mt-3 max-w-prose text-plum-soft">
            Answer a few short questions, one at a time, and your answers become the letter.
          </p>
          <ul className="mt-8 grid gap-x-12 gap-y-6 font-read text-2xl leading-snug italic sm:grid-cols-2">
            {guideFor("Grandma")
              .slice(1, 5)
              .map((p) => (
                <li key={p.id}>{p.question}</li>
              ))}
          </ul>
        </div>
      </section>
    </>
  );
}
