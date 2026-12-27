"use client";

import { useEffect, useRef, useState } from "react";
import CopyBox from "@/components/CopyBox";
import VoiceRecorder from "@/components/VoiceRecorder";
import { LIMITS } from "@/lib/limits";
import { shrinkPhoto } from "@/lib/photo";
import type { Prompt } from "@/lib/prompts";

type Draft = { authorName: string; relation: string; answers: Record<string, string> };

export default function ContributeForm({
  token,
  name,
  organiser,
  prompts,
}: {
  token: string;
  name: string;
  organiser: string;
  prompts: Prompt[];
}) {
  const draftKey = `taikkuu-draft-${token}`;
  const [draft, setDraft] = useState<Draft>({ authorName: "", relation: "", answers: {} });
  const [open, setOpen] = useState<string[]>([]);
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [voice, setVoice] = useState<Blob | null>(null);
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [editLink, setEditLink] = useState("");
  const boxes = useRef<Record<string, HTMLTextAreaElement | null>>({});

  // Bring back words typed earlier on this device. Read after the first
  // render because the server has no access to them.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(draftKey);
      if (!saved) return;
      const d = JSON.parse(saved) as Draft;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDraft(d);
      setOpen(Object.keys(d.answers).filter((id) => d.answers[id]));
    } catch {
      // Private browsing or a damaged draft: start fresh.
    }
  }, [draftKey]);

  function change(next: Draft) {
    setDraft(next);
    try {
      localStorage.setItem(draftKey, JSON.stringify(next));
    } catch {
      // The draft just won't survive a reload.
    }
  }

  function setAnswer(id: string, text: string) {
    change({ ...draft, answers: { ...draft.answers, [id]: text } });
  }

  function insertStarter(prompt: Prompt) {
    setAnswer(prompt.id, prompt.starter);
    boxes.current[prompt.id]?.focus();
  }

  async function pickPhoto(file: File | undefined) {
    if (!file) return;
    setError("");
    try {
      const blob = await shrinkPhoto(file);
      if (photo) URL.revokeObjectURL(photo.url);
      setPhoto({ blob, url: URL.createObjectURL(blob) });
    } catch {
      setError("We couldn’t open that photo. Please try another one.");
    }
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    // A starter sentence left untouched isn't an answer yet.
    const answers = prompts
      .map((p) => ({ id: p.id, text: (draft.answers[p.id] ?? "").trim(), starter: p.starter.trim() }))
      .filter((a) => a.text && a.text !== a.starter);
    if (answers.length === 0 && !voice) {
      setError("Please answer one of the questions or record your voice.");
      return;
    }

    const form = new FormData();
    form.set("authorName", draft.authorName);
    form.set("relation", draft.relation);
    for (const a of answers) form.set(`answer-${a.id}`, a.text);
    if (photo) form.set("photo", photo.blob, "photo.jpg");
    if (voice) form.set("voice", voice, "voice");

    setSending(true);
    try {
      const res = await fetch(`/api/t/${token}`, { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Your message wasn’t sent. Please try again.");
        return;
      }
      try {
        localStorage.removeItem(draftKey);
      } catch {}
      setEditLink(`${window.location.origin}/my/${data.editKey}`);
      window.scrollTo(0, 0);
    } catch {
      setError("Your message wasn’t sent. Check your connection and try again; your words are still here.");
    } finally {
      setSending(false);
    }
  }

  if (editLink) {
    return (
      <div>
        <h2 className="font-display text-3xl">Thank you. {organiser} has your message.</h2>
        <p className="mt-3 text-lg">
          {name} will get to hear something most people never do. If you want to change or delete what you wrote, keep
          this private link:
        </p>
        <div className="mt-6">
          <CopyBox label="Copy my link" text={editLink} />
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={send} className="flex flex-col gap-12">
      <section>
        <h2 className="font-display text-2xl">Pick the question that’s easiest</h2>
        <p className="mt-1 text-plum-soft">One is enough. Write the way you’d talk to {name}.</p>
        <div className="mt-5 divide-y divide-rule border-y border-rule">
          {prompts.map((p) => {
            const isOpen = open.includes(p.id);
            const text = draft.answers[p.id] ?? "";
            return (
              <div key={p.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => {
                    setOpen(isOpen ? open.filter((id) => id !== p.id) : [...open, p.id]);
                    if (!isOpen) requestAnimationFrame(() => boxes.current[p.id]?.focus());
                  }}
                  className="flex w-full cursor-pointer items-baseline justify-between gap-4 py-4 text-left font-read text-xl leading-snug hover:text-pen"
                >
                  <span id={`q-${p.id}`}>{p.question}</span>
                  <span className="shrink-0 font-sans text-base text-plum-soft">
                    {isOpen ? "Close" : text ? "Continue" : "Answer"}
                  </span>
                </button>
                {isOpen && (
                  <div className="pb-6">
                    <textarea
                      ref={(el) => {
                        boxes.current[p.id] = el;
                      }}
                      aria-labelledby={`q-${p.id}`}
                      rows={6}
                      maxLength={LIMITS.answer}
                      value={text}
                      onChange={(e) => setAnswer(p.id, e.target.value)}
                      className="field font-read text-xl leading-relaxed"
                    />
                    {p.starter && !text && (
                      <button type="button" onClick={() => insertStarter(p)} className="link mt-2 min-h-11 cursor-pointer text-left">
                        Start me off: “{p.starter.trim()}…”
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="font-display text-2xl">Or say it out loud</h2>
        <p className="mt-1 mb-4 text-plum-soft">Up to 3 minutes. {name} will hear your real voice.</p>
        <VoiceRecorder onChange={setVoice} onRecording={setRecording} />
      </section>

      <section>
        <h2 className="font-display text-2xl">Add a photo</h2>
        <p className="mt-1 mb-4 text-plum-soft">Optional. One of the two of you is lovely.</p>
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element -- local preview
          <img src={photo.url} alt="Your chosen photo" className="mb-4 max-h-64 rounded" />
        )}
        <div className="flex flex-wrap gap-3">
          <label className="btn btn-quiet focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-pen">
            {photo ? "Choose a different photo" : "Choose a photo"}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                pickPhoto(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
          {photo && (
            <button type="button" className="btn btn-quiet" onClick={() => setPhoto(null)}>
              Remove photo
            </button>
          )}
        </div>
      </section>

      <section className="flex flex-col gap-5">
        <h2 className="font-display text-2xl">Sign it</h2>
        <label className="flex flex-col gap-1.5">
          <span className="font-semibold">Your name</span>
          <input
            required
            autoComplete="name"
            maxLength={LIMITS.name}
            value={draft.authorName}
            onChange={(e) => change({ ...draft, authorName: e.target.value })}
            className="field"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-semibold">
            How do you know {name}? <span className="font-normal text-plum-soft">(optional)</span>
          </span>
          <input
            maxLength={LIMITS.name}
            placeholder="Neighbour since 1998"
            value={draft.relation}
            onChange={(e) => change({ ...draft, relation: e.target.value })}
            className="field"
          />
        </label>
        {error && (
          <p role="alert" className="font-medium text-pen">
            {error}
          </p>
        )}
        <button className="btn btn-main self-start text-lg" disabled={sending || recording}>
          {sending ? "Sending…" : recording ? "Finish recording first" : `Send to ${organiser}`}
        </button>
      </section>
    </form>
  );
}
