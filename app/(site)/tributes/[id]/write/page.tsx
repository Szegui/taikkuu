import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import LetterForm from "@/components/LetterForm";
import { getSessionUser } from "@/lib/auth";
import { getOwnTribute, listContributions } from "@/lib/tributes";

export const metadata: Metadata = { title: "Your letter" };

export default async function WritePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const tribute = await getOwnTribute((await params).id, user.id);
  if (!tribute) notFound();
  const letter = (await listContributions(tribute.id)).find((c) => c.by_organiser);

  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <h1 className="font-display text-4xl leading-tight">Your letter to {tribute.recipient_name}</h1>
      {tribute.given_at && (
        <p className="mt-3 text-plum-soft">{tribute.recipient_name} already has the link and will see what you change.</p>
      )}
      <div className="mt-10">
        <LetterForm
          userName={user.display_name}
          saved={{
            tributeId: tribute.id,
            recipientName: tribute.recipient_name,
            signature: letter?.author_name ?? user.display_name,
            text: letter?.answers.map((a) => a.text).join("\n\n") ?? "",
            photoId: letter?.photo_id ?? null,
            voiceId: letter?.voice_id ?? null,
          }}
        />
      </div>
    </div>
  );
}
