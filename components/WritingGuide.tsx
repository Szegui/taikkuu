"use client";

import { useEffect, useRef, useState } from "react";
import { assemble, type GuideStep } from "@/lib/guide";
import { LIMITS } from "@/lib/limits";

/** Walks someone from a blank page to a letter, one question at a time. */
export default function WritingGuide({
  steps,
  answers,
  onAnswer,
  onFinish,
  onClose,
}: {
  steps: GuideStep[];
  answers: Record<string, string>;
  onAnswer: (id: string, text: string) => void;
  onFinish: (letter: string) => void;
  onClose: () => void;
}) {
  const [at, setAt] = useState(0);
  const box = useRef<HTMLTextAreaElement>(null);
  const step = steps[at];
  const text = answers[step.id] ?? "";
  const last = at === steps.length - 1;
  const letter = assemble(steps, answers);

  useEffect(() => box.current?.focus(), [at]);

  function start(starter: string) {
    onAnswer(step.id, starter);
    requestAnimationFrame(() => {
      box.current?.focus();
      box.current?.setSelectionRange(starter.length, starter.length);
    });
  }

  return (
    <section aria-label="Writing guide" className="rounded-lg bg-marigold-soft p-5 sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <p>
          Question {at + 1} of {steps.length}
        </p>
        <button type="button" onClick={onClose} className="link min-h-11 cursor-pointer">
          Close the guide
        </button>
      </div>
      <h2 id="guide-question" className="mt-2 font-display text-2xl leading-snug break-words sm:text-3xl">
        {step.question}
      </h2>
      <p id="guide-tip" className="mt-2">
        {step.tip}
      </p>

      {step.example && (
        <dl className="mt-5 grid gap-x-4 gap-y-1 border-l-2 border-marigold pl-4 sm:grid-cols-[auto_1fr]">
          <dt className="text-plum-soft">Instead of</dt>
          <dd className="font-read text-lg italic">{step.example.vague}</dd>
          <dt className="text-plum-soft">Try</dt>
          <dd className="font-read text-lg italic">{step.example.specific}</dd>
        </dl>
      )}

      <textarea
        ref={box}
        rows={5}
        aria-labelledby="guide-question"
        aria-describedby="guide-tip"
        maxLength={LIMITS.guideAnswer}
        value={text}
        onChange={(e) => onAnswer(step.id, e.target.value)}
        className="field mt-6 font-read text-xl leading-relaxed"
      />
      {(!text.trim() || step.starters.includes(text)) && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span>Start with</span>
          {step.starters.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => start(s)}
              className="btn btn-small bg-page font-read font-normal hover:bg-marigold"
            >
              {s.trim().replace(/:$/, "")}…
            </button>
          ))}
        </div>
      )}

      <div className="mt-7 flex flex-wrap gap-3">
        {at > 0 && (
          <button type="button" className="btn btn-quiet hover:bg-page" onClick={() => setAt(at - 1)}>
            Back
          </button>
        )}
        {last ? (
          <button type="button" className="btn btn-main" disabled={!letter} onClick={() => onFinish(letter)}>
            Put my letter together
          </button>
        ) : (
          <button type="button" className="btn btn-main" onClick={() => setAt(at + 1)}>
            {text.trim() ? "Next" : "Skip"}
          </button>
        )}
      </div>
    </section>
  );
}
