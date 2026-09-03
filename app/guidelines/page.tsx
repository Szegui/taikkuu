export default function GuidelinesPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-2xl text-ocean">Community guidelines & safety</h1>

      <div className="mt-6 flex flex-col gap-6 text-sm leading-relaxed text-foreground/80">
        <div>
          <h2 className="font-display text-lg text-ocean">The one rule</h2>
          <p className="mt-2">
            Taikkuu only exists for gratitude. Bottles should be thank-yous —
            never demands, romantic pursuit of someone who hasn&rsquo;t
            consented to contact, harassment, or a way to track someone down.
            If a bottle doesn&rsquo;t feel like a genuine thank you, report it.
          </p>
        </div>
        <div>
          <h2 className="font-display text-lg text-ocean">How consent works here</h2>
          <p className="mt-2">
            Writing a bottle never reveals your identity, and claiming one
            never reveals the claimant&rsquo;s identity either. A private
            conversation only opens when the sender explicitly accepts a
            specific claim. Either side can simply not act — a bottle floating
            forever, or a claim never being accepted, is a completely normal
            and expected outcome.
          </p>
        </div>
        <div>
          <h2 className="font-display text-lg text-ocean">What to avoid sharing</h2>
          <p className="mt-2">
            Recipient hints are public to anyone browsing the sea. Please
            don&rsquo;t include information that could let a stranger locate
            or identify someone against their will — a full name and
            employer, a home address, or similarly identifying details.
            Enough to help the right person recognize themselves is usually
            enough.
          </p>
        </div>
        <div>
          <h2 className="font-display text-lg text-ocean">Reporting</h2>
          <p className="mt-2">
            Every bottle has a &ldquo;Report&rdquo; option. Reporting
            immediately pulls a bottle out of the public sea while it&rsquo;s
            reviewed.
          </p>
        </div>
      </div>
    </div>
  );
}
