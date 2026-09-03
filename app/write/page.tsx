import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { createBottle } from "@/lib/actions";

export default async function WritePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/write");

  return (
    <div className="mx-auto max-w-xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-2xl text-ocean">Write your thank you</h1>
      <p className="mt-2 text-sm text-foreground/70">
        Say whatever you never got to say. You can add hints to help the right
        person recognize themselves, but you don&rsquo;t have to. Your name is
        never shown — only your message and hints float in the sea.
      </p>

      <form action={createBottle} className="paper-card mt-6 flex flex-col gap-4 rounded-2xl p-6">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">Your message</span>
          <textarea
            name="message"
            required
            maxLength={4000}
            rows={8}
            placeholder="Dear... Thank you for..."
            className="rounded-lg border border-line bg-background px-3 py-2 outline-none focus:border-tide"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">Hints for who this is for (optional)</span>
          <input
            name="recipientHint"
            maxLength={300}
            placeholder="e.g. My 4th grade teacher, Mrs. Alaku, at a school in Iqaluit around 1998"
            className="rounded-lg border border-line bg-background px-3 py-2 outline-none focus:border-tide"
          />
          <span className="text-xs text-muted">
            A name, place, or rough time helps them recognize it&rsquo;s them —
            but only share what you&rsquo;re comfortable making public.
          </span>
        </label>
        <button
          type="submit"
          className="mt-2 self-start rounded-full bg-amber px-6 py-2.5 font-medium text-paper hover:bg-amber-dark"
        >
          Seal and set it out to sea
        </button>
      </form>
    </div>
  );
}
