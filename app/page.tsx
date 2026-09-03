import Link from "next/link";

export default function Home() {
  return (
    <div>
      <section className="mx-auto max-w-3xl px-4 pt-16 pb-12 text-center sm:px-6 sm:pt-24">
        <p className="font-display text-sm italic text-tide">taikkuu · thank you, in Inuktitut</p>
        <h1 className="mt-4 font-display text-4xl leading-tight text-ocean sm:text-5xl">
          Some thank-yous never got said.
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-foreground/80">
          A teacher who changed everything. A stranger who helped on a hard day.
          Someone you admire but have no way to reach. Taikkuu lets you send them
          a thank you anyway — sealed like a note in a bottle, set out to sea, in
          case it ever finds them.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/write"
            className="rounded-full bg-amber px-6 py-3 font-medium text-paper hover:bg-amber-dark"
          >
            Write a thank you
          </Link>
          <Link
            href="/sea"
            className="rounded-full border border-line bg-paper px-6 py-3 font-medium text-ocean hover:bg-black/5"
          >
            Browse the sea
          </Link>
        </div>
      </section>

      <section className="border-y border-line bg-paper">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
          <h2 className="font-display text-2xl text-ocean">How it works</h2>
          <div className="mt-8 grid gap-8 sm:grid-cols-3">
            <div>
              <div className="font-display text-3xl text-amber">1</div>
              <h3 className="mt-2 font-medium">Write your bottle</h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground/70">
                Write the thank you you never got to say. Add hints to help the
                right person recognize themselves — a name, a place, roughly
                when. Your identity stays private for now.
              </p>
            </div>
            <div>
              <div className="font-display text-3xl text-amber">2</div>
              <h3 className="mt-2 font-medium">It floats, anonymously</h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground/70">
                Your bottle joins the sea, public for anyone to read. If someone
                thinks it might be meant for them, they can claim it and explain
                why.
              </p>
            </div>
            <div>
              <div className="font-display text-3xl text-amber">3</div>
              <h3 className="mt-2 font-medium">Both sides agree, or it stays a bottle</h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground/70">
                You review each claim and decide whether to accept it. Only when
                you both agree does a private conversation open. No pressure,
                no obligation — most bottles just float, and that&rsquo;s okay.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <div className="paper-card rounded-2xl p-8">
          <h2 className="font-display text-xl text-ocean">Our one principle</h2>
          <p className="mt-3 leading-relaxed text-foreground/80">
            This is a message in a bottle, not a search engine. Taikkuu never
            reveals who wrote a message, or matches people automatically.
            Connection is only ever made when <em>both</em> people choose it —
            the sender by accepting a claim, and the person who finds the
            bottle by claiming it. Until then, nothing is shared, and no one
            is found without wanting to be.
          </p>
        </div>
      </section>
    </div>
  );
}
