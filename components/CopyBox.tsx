"use client";

import { useState } from "react";

/** Shows text someone needs to send, with a button to copy it. */
export default function CopyBox({ text, label, multiline }: { text: string; label: string; multiline?: boolean }) {
  const [result, setResult] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setResult("Copied");
    } catch {
      setResult("Select the text and copy it");
    }
  }

  return (
    <div>
      {multiline ? (
        <textarea readOnly aria-label={label} value={text} rows={8} className="field" onFocus={(e) => e.target.select()} />
      ) : (
        <input readOnly aria-label={label} value={text} className="field" onFocus={(e) => e.target.select()} />
      )}
      <div className="mt-3 flex items-center gap-4">
        <button type="button" onClick={copy} className="btn btn-main">
          {label}
        </button>
        <span role="status">{result}</span>
      </div>
    </div>
  );
}
