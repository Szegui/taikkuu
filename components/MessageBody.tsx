import type { Contribution } from "@/lib/tributes";

/** One person's words, photo and voice. `access` is the query that unlocks the media for this viewer. */
export default function MessageBody({
  contribution: c,
  access = "",
  large,
}: {
  contribution: Contribution;
  access?: string;
  large?: boolean;
}) {
  return (
    <div className={`font-read ${large ? "text-[1.4rem] leading-[1.6] sm:text-2xl sm:leading-[1.6]" : "text-xl leading-relaxed"}`}>
      {c.photo_id && (
        // eslint-disable-next-line @next/next/no-img-element -- private image, must not go through the shared image cache
        <img
          src={`/api/media/${c.photo_id}${access}`}
          alt={`Photo shared by ${c.author_name}`}
          className={`mt-5 rounded ${large ? "max-h-[70vh]" : "max-h-72"} max-w-full print:max-h-[4in]`}
        />
      )}
      {c.answers.map((a, i) => (
        <div key={i} className="mt-5">
          {a.prompt && !large && <p className="font-sans text-base text-plum-soft">{a.prompt}</p>}
          <p className="break-words whitespace-pre-wrap">{a.text}</p>
        </div>
      ))}
      {c.voice_id && (
        <>
          <audio
            controls
            preload="metadata"
            src={`/api/media/${c.voice_id}${access}`}
            aria-label={`Voice message from ${c.author_name}`}
            className="no-print mt-5 w-full max-w-md"
          />
          <p className="mt-4 hidden text-lg italic print:block">{c.author_name} also left a voice message, on the web page.</p>
        </>
      )}
    </div>
  );
}
