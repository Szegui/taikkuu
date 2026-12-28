"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import PhotoPicker from "@/components/PhotoPicker";
import VoiceRecorder from "@/components/VoiceRecorder";
import { LIMITS } from "@/lib/limits";
import { promptsFor } from "@/lib/prompts";

const DRAFT_KEY = "taikkuu-draft-letter";

export type SavedLetter = {
  tributeId: string;
  recipientName: string;
  signature: string;
  text: string;
  photoId: string | null;
  voiceId: string | null;
};

/** Where one person writes to another. With `saved`, it changes a letter that exists. */
export default function LetterForm({ userName, saved }: { userName: string; saved?: SavedLetter }) {
  const router = useRouter();
  const [words, setWords] = useState({
    recipientName: saved?.recipientName ?? "",
    signature: saved?.signature ?? userName,
    text: saved?.text ?? "",
  });
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [voice, setVoice] = useState<Blob | null>(null);
  const [keepPhoto, setKeepPhoto] = useState(!!saved?.photoId);
  const [keepVoice, setKeepVoice] = useState(!!saved?.voiceId);
  const [recording, setRecording] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const letter = useRef<HTMLTextAreaElement>(null);
  const isNew = !saved;
  const name = words.recipientName.trim();

  // Bring back a letter started earlier on this device. Read after the first
  // render because the server has no access to it.
  useEffect(() => {
    if (!isNew) return;
    try {
      const draft = localStorage.getItem(DRAFT_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (draft) setWords(JSON.parse(draft));
    } catch {
      // Private browsing or a damaged draft: start fresh.
    }
  }, [isNew]);

  function change(part: Partial<typeof words>) {
    const next = { ...words, ...part };
    setWords(next);
    if (!isNew) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
    } catch {
      // The draft just won't survive a reload.
    }
  }

  function addStarter(starter: string) {
    const before = words.text.trimEnd();
    change({ text: before ? `${before}\n\n${starter}` : starter });
    requestAnimationFrame(() => {
      const box = letter.current;
      box?.focus();
      box?.setSelectionRange(box.value.length, box.value.length);
    });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!words.text.trim() && !voice && !keepVoice) {
      setError("Please write a few words or record your voice.");
      return;
    }
    const form = new FormData();
    if (saved) form.set("tributeId", saved.tributeId);
    form.set("recipientName", words.recipientName);
    form.set("signature", words.signature);
    form.set("text", words.text);
    if (keepPhoto) form.set("keep-photo", "yes");
    if (keepVoice) form.set("keep-voice", "yes");
    if (photo) form.set("photo", photo, "photo.jpg");
    if (voice) form.set("voice", voice, "voice");

    setSaving(true);
    try {
      const res = await fetch("/api/letters", { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Your letter wasn’t saved. Please try again.");
        setSaving(false);
        return;
      }
      try {
        if (isNew) localStorage.removeItem(DRAFT_KEY);
      } catch {}
      router.push(`/tributes/${data.id}`);
      router.refresh();
    } catch {
      setError("Your letter wasn’t saved. Check your connection and try again; your words are still here.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-10">
      <label className="flex flex-col gap-1.5">
        <span className="font-display text-2xl">Who is it for?</span>
        <input
          required
          maxLength={LIMITS.name}
          placeholder="The name you call them"
          value={words.recipientName}
          onChange={(e) => change({ recipientName: e.target.value })}
          className="field text-xl"
        />
      </label>

      <section>
        <label className="flex flex-col gap-1.5">
          <span className="font-display text-2xl">What do you want {name || "them"} to know?</span>
          <span className="text-plum-soft">A few honest sentences are plenty. Write the way you talk.</span>
          <textarea
            ref={letter}
            rows={11}
            maxLength={LIMITS.letter}
            value={words.text}
            onChange={(e) => change({ text: e.target.value })}
            className="field mt-2 font-read text-xl leading-relaxed"
          />
        </label>
        <h3 className="mt-6 font-semibold">Stuck? Pick a question and we’ll start the sentence.</h3>
        <ul className="mt-2 divide-y divide-rule border-y border-rule">
          {promptsFor(name || "this person")
            .filter((p) => p.starter)
            .map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => addStarter(p.starter)}
                  className="min-h-11 w-full cursor-pointer py-3 text-left font-read text-lg leading-snug hover:text-pen"
                >
                  {p.question}
                </button>
              </li>
            ))}
        </ul>
      </section>

      <section>
        <h2 className="font-display text-2xl">Say it out loud</h2>
        <p className="mt-1 mb-4 text-plum-soft">Optional, up to 3 minutes. {name || "They"} will hear your real voice.</p>
        {saved?.voiceId && keepVoice ? (
          <div className="flex flex-col items-start gap-3">
            <audio controls src={`/api/media/${saved.voiceId}`} aria-label="Your recording" className="w-full max-w-md" />
            <button type="button" className="btn btn-quiet" onClick={() => setKeepVoice(false)}>
              Remove and record again
            </button>
          </div>
        ) : (
          <VoiceRecorder onChange={setVoice} onRecording={setRecording} />
        )}
      </section>

      <section>
        <h2 className="font-display text-2xl">Add a photo</h2>
        <p className="mt-1 mb-4 text-plum-soft">Optional. One of the two of you is lovely.</p>
        <PhotoPicker
          onChange={setPhoto}
          saved={saved?.photoId && keepPhoto ? `/api/media/${saved.photoId}` : undefined}
          onRemoveSaved={() => setKeepPhoto(false)}
        />
      </section>

      <section className="flex flex-col gap-5">
        <label className="flex flex-col gap-1.5">
          <span className="font-display text-2xl">Sign it</span>
          <input
            required
            maxLength={LIMITS.name}
            value={words.signature}
            onChange={(e) => change({ signature: e.target.value })}
            className="field"
          />
        </label>
        {error && (
          <p role="alert" className="font-medium text-pen">
            {error}
          </p>
        )}
        <div>
          <button className="btn btn-main text-lg" disabled={saving || recording}>
            {saving ? "Saving…" : recording ? "Finish recording first" : "Save my letter"}
          </button>
          {!saved && <p className="mt-3 text-plum-soft">Only you can see it until you share it.</p>}
        </div>
      </section>
    </form>
  );
}
