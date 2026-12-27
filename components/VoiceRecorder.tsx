"use client";

import { useEffect, useRef, useState } from "react";
import { LIMITS } from "@/lib/limits";

function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export default function VoiceRecorder({
  onChange,
  onRecording,
}: {
  onChange: (voice: Blob | null) => void;
  onRecording: (recording: boolean) => void;
}) {
  const [seconds, setSeconds] = useState(0);
  const [state, setState] = useState<"idle" | "asking" | "recording">("idle");
  const [url, setUrl] = useState("");
  const [problem, setProblem] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);

  useEffect(() => {
    if (state !== "recording") return;
    const started = Date.now();
    const timer = setInterval(() => {
      const s = Math.floor((Date.now() - started) / 1000);
      setSeconds(s);
      if (s >= LIMITS.voiceSeconds && recorder.current?.state === "recording") recorder.current.stop();
    }, 250);
    return () => clearInterval(timer);
  }, [state]);

  useEffect(() => () => recorder.current?.stream.getTracks().forEach((t) => t.stop()), []);

  async function start() {
    setProblem("");
    if (!navigator.mediaDevices || typeof MediaRecorder === "undefined") {
      setProblem("This browser can’t record sound. You can write your message instead.");
      return;
    }
    setState("asking");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setState("idle");
      setProblem("We can’t use your microphone. Allow it in your browser’s settings, or write your message instead.");
      return;
    }
    const r = new MediaRecorder(stream, { audioBitsPerSecond: 64_000 });
    const chunks: Blob[] = [];
    r.ondataavailable = (e) => chunks.push(e.data);
    r.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      const blob = new Blob(chunks, { type: r.mimeType });
      setUrl(URL.createObjectURL(blob));
      onChange(blob);
      setState("idle");
      onRecording(false);
    };
    recorder.current = r;
    setSeconds(0);
    r.start();
    setState("recording");
    onRecording(true);
  }

  function remove() {
    URL.revokeObjectURL(url);
    setUrl("");
    onChange(null);
  }

  return (
    <div>
      {url && state !== "recording" ? (
        <div className="flex flex-col items-start gap-3">
          <audio controls src={url} aria-label="Your recording" className="w-full max-w-md" />
          <button type="button" onClick={remove} className="btn btn-quiet">
            Remove and record again
          </button>
        </div>
      ) : state === "recording" ? (
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" onClick={() => recorder.current?.stop()} className="btn border-pen bg-pen text-page">
            Stop recording
          </button>
          <span className="text-lg tabular-nums">
            {clock(seconds)} of {clock(LIMITS.voiceSeconds)}
          </span>
        </div>
      ) : (
        <button type="button" onClick={start} disabled={state === "asking"} className="btn btn-quiet">
          {state === "asking" ? "Waiting for your microphone…" : "Record your voice"}
        </button>
      )}
      <p role="status" className={problem ? "mt-3 font-medium text-pen" : ""}>
        {problem}
      </p>
    </div>
  );
}
