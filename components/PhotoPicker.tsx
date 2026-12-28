"use client";

import { useState } from "react";
import { shrinkPhoto } from "@/lib/photo";

/** `saved` is the address of a photo already stored with the letter. */
export default function PhotoPicker({
  onChange,
  saved,
  onRemoveSaved,
}: {
  onChange: (photo: Blob | null) => void;
  saved?: string;
  onRemoveSaved?: () => void;
}) {
  const [url, setUrl] = useState("");
  const [problem, setProblem] = useState("");
  const shown = url || saved;

  async function pick(file: File | undefined) {
    if (!file) return;
    setProblem("");
    try {
      const blob = await shrinkPhoto(file);
      if (url) URL.revokeObjectURL(url);
      setUrl(URL.createObjectURL(blob));
      onChange(blob);
    } catch {
      setProblem("We couldn’t open that photo. Please try another one.");
    }
  }

  function remove() {
    if (url) URL.revokeObjectURL(url);
    setUrl("");
    onChange(null);
    onRemoveSaved?.();
  }

  return (
    <div>
      {shown && (
        // eslint-disable-next-line @next/next/no-img-element -- local preview or private image
        <img src={shown} alt="Your chosen photo" className="mb-4 max-h-64 rounded" />
      )}
      <div className="flex flex-wrap gap-3">
        <label className="btn btn-quiet focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-pen">
          {shown ? "Choose a different photo" : "Choose a photo"}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => {
              pick(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
        {shown && (
          <button type="button" className="btn btn-quiet" onClick={remove}>
            Remove photo
          </button>
        )}
      </div>
      <p role="status" className={problem ? "mt-3 font-medium text-pen" : ""}>
        {problem}
      </p>
    </div>
  );
}
