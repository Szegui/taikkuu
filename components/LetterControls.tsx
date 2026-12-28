"use client";

import { useEffect, useRef, useState } from "react";

export type SpokenItem = { say: string } | { play: string };

/** Speech engines cut off long passages, so read a sentence or so at a time. */
function toChunks(text: string) {
  return text.match(/[^.!?\n]+[.!?]*[”"’']*\s*|\n+/g)?.map((s) => s.trim()).filter(Boolean) ?? [];
}

export default function LetterControls({ items }: { items: SpokenItem[] }) {
  const [listening, setListening] = useState(false);
  const [problem, setProblem] = useState("");
  const run = useRef(0);
  const audio = useRef<HTMLAudioElement | null>(null);

  function stop() {
    run.current++;
    audio.current?.pause();
    window.speechSynthesis?.cancel();
    setListening(false);
  }

  useEffect(
    () => () => {
      run.current++;
      audio.current?.pause();
      window.speechSynthesis?.cancel();
    },
    [],
  );

  function say(text: string) {
    return new Promise<void>((resolve, reject) => {
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.92;
      u.onend = () => resolve();
      u.onerror = (e) => (e.error === "canceled" || e.error === "interrupted" ? resolve() : reject(e));
      window.speechSynthesis.speak(u);
    });
  }

  function play(url: string) {
    return new Promise<void>((resolve, reject) => {
      const a = new Audio(url);
      audio.current = a;
      a.onended = () => resolve();
      a.onpause = () => resolve();
      a.onerror = reject;
      a.play().catch(reject);
    });
  }

  async function listen() {
    const mine = ++run.current;
    setProblem("");
    setListening(true);
    try {
      for (const item of items) {
        const parts = "say" in item ? toChunks(item.say).map((t) => () => say(t)) : [() => play(item.play)];
        for (const part of parts) {
          if (run.current !== mine) return;
          await part();
        }
      }
    } catch {
      if (run.current === mine) setProblem("This device couldn’t read it aloud. You can still read it below.");
    }
    if (run.current === mine) setListening(false);
  }

  return (
    <div className="no-print mt-9">
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={listening ? stop : listen} className="btn btn-main text-lg">
          {listening ? "Stop" : "Listen to it"}
        </button>
        <button type="button" onClick={() => window.print()} className="btn btn-quiet text-lg hover:bg-plum/10">
          Print or save a copy
        </button>
      </div>
      <p role="status" className="mt-3 text-lg">
        {problem}
      </p>
    </div>
  );
}
