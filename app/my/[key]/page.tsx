import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ActionForm from "@/components/ActionForm";
import { deleteContribution, updateContribution } from "@/lib/actions";
import { LIMITS } from "@/lib/limits";
import { getContributionByKey } from "@/lib/tributes";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your message", robots: { index: false, follow: false } };

export default async function MyMessagePage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (key === "deleted") {
    return (
      <main className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-3xl">Your message is deleted</h1>
        <p className="mt-3 text-plum-soft">If you’d like to write a new one, use the invitation link again.</p>
      </main>
    );
  }
  const c = await getContributionByKey(key);
  if (!c) notFound();
  const access = `?my=${key}`;

  return (
    <main className="mx-auto max-w-2xl px-4 py-14">
      <h1 className="font-display text-4xl leading-tight">Your message for {c.recipient_name}</h1>
      <p className="mt-3 mb-9 text-plum-soft">
        If you change your words, {c.organiser_name} reads them again before {c.recipient_name} can see them.
      </p>
      {c.photo_id && (
        // eslint-disable-next-line @next/next/no-img-element -- private image
        <img src={`/api/media/${c.photo_id}${access}`} alt="The photo you added" className="mb-8 max-h-72 rounded" />
      )}
      {c.voice_id && (
        <audio controls src={`/api/media/${c.voice_id}${access}`} aria-label="Your recording" className="mb-8 w-full max-w-md" />
      )}
      {c.answers.length > 0 && (
        <ActionForm action={updateContribution} submitLabel="Save changes" savedMessage="Saved">
          <input type="hidden" name="key" value={key} />
          {c.answers.map((a) => (
            <label key={a.prompt} className="flex flex-col gap-2">
              <span className="font-read text-xl">{a.prompt || "Your words"}</span>
              <textarea
                name="text"
                rows={7}
                maxLength={LIMITS.answer}
                defaultValue={a.text}
                className="field font-read text-xl leading-relaxed"
              />
            </label>
          ))}
        </ActionForm>
      )}
      <details className="mt-14 border-t border-rule pt-6">
        <summary className="cursor-pointer text-lg font-semibold">Delete my message</summary>
        <p className="mt-4">This removes your words, photo and recording. It can’t be undone.</p>
        <form action={deleteContribution} className="mt-4">
          <input type="hidden" name="key" value={key} />
          <button className="btn border-pen text-pen hover:bg-pen hover:text-page">Delete it for good</button>
        </form>
      </details>
    </main>
  );
}
