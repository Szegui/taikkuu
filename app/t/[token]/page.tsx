import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ContributeForm from "@/components/ContributeForm";
import { promptsFor } from "@/lib/prompts";
import { formatDate, getTributeByInvite } from "@/lib/tributes";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Add your words",
  description: "You’re invited to say something for someone, while they can read it.",
  robots: { index: false, follow: false },
};

export default async function ContributePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const tribute = await getTributeByInvite(token);
  if (!tribute) notFound();
  const name = tribute.recipient_name;

  return (
    <main>
      <header className="bg-marigold px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-2xl">
          <h1 className="font-display text-4xl leading-tight break-words sm:text-5xl">
            What would you want {name} to know?
          </h1>
          <p className="mt-5 text-xl leading-relaxed">
            {tribute.organiser_name} is writing to {name}
            {tribute.occasion && ` (${tribute.occasion})`} to say what people usually save for a eulogy, while {name} can
            still read it. Would you add something?
          </p>
          <p className="mt-3 text-lg">
            {tribute.organiser_name} reads your message first, then gives them all to {name}
            {tribute.give_on ? ` on ${formatDate(tribute.give_on)}` : ""}.
          </p>
        </div>
      </header>
      <div className="mx-auto max-w-2xl px-4 py-12">
        <ContributeForm token={token} name={name} organiser={tribute.organiser_name} prompts={promptsFor(name)} />
      </div>
    </main>
  );
}
