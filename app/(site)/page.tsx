import Link from "next/link";
import { promptsFor } from "@/lib/prompts";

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
              Eulogies hold the best things we ever say about someone, and that person never hears them. Taikkuu helps
              you gather those words and give them now.
            </p>
            <Link href="/tributes/new" className="btn btn-main mt-8 text-lg">
              Start a living eulogy
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-x-16 gap-y-10 px-4 pt-20 sm:px-8 lg:grid-cols-[1fr_2fr]">
        <h2 className="font-display text-3xl leading-tight">From first message to the day you give it</h2>
        <ol className="divide-y divide-rule border-y border-rule">
          {[
            ["You name the person", "Say who it’s for and, if you like, the birthday, anniversary or ordinary Sunday you’ll give it."],
            ["You invite the people who love them", "Send one private link. They write or record their voice in a few minutes, without making an account."],
            ["You read everything first", "Choose what goes in and in what order. The person sees nothing until you decide it’s ready."],
            ["They get to hear it", "Send them a private page to read or listen to, print it, or stand up and read it aloud yourself."],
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
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-8">
        <div className="rounded-lg bg-mist px-6 py-12 sm:px-14">
          <h2 className="font-display text-3xl">Nobody starts with a blank page</h2>
          <p className="mt-3 max-w-prose text-plum-soft">
            Everyone you invite gets a few questions to choose from. One honest answer is enough.
          </p>
          <ul className="mt-8 grid gap-x-12 gap-y-6 font-read text-2xl leading-snug italic sm:grid-cols-2">
            {promptsFor("Grandma")
              .slice(0, 4)
              .map((p) => (
                <li key={p.id}>{p.question}</li>
              ))}
          </ul>
        </div>
      </section>
    </>
  );
}
