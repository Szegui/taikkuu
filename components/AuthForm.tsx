"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Mode = "signup" | "login";

export default function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const payload =
      mode === "signup"
        ? {
            email: form.get("email"),
            password: form.get("password"),
            displayName: form.get("displayName"),
          }
        : { email: form.get("email"), password: form.get("password") };

    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Something went wrong. Please check your connection and try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="paper-card flex flex-col gap-4 rounded-2xl p-6">
      {mode === "signup" && (
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">Display name</span>
          <input
            name="displayName"
            required
            maxLength={80}
            placeholder="How should people see you? (this stays private on your bottles)"
            className="rounded-lg border border-line bg-background px-3 py-2 outline-none focus:border-tide"
          />
        </label>
      )}
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">Email</span>
        <input
          name="email"
          type="email"
          required
          className="rounded-lg border border-line bg-background px-3 py-2 outline-none focus:border-tide"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">Password</span>
        <input
          name="password"
          type="password"
          required
          minLength={mode === "signup" ? 8 : undefined}
          className="rounded-lg border border-line bg-background px-3 py-2 outline-none focus:border-tide"
        />
        {mode === "signup" && (
          <span className="text-xs text-muted">At least 8 characters.</span>
        )}
      </label>
      {error && <p className="text-sm text-amber-dark">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="mt-2 rounded-full bg-ocean px-5 py-2.5 font-medium text-paper hover:bg-ocean-light disabled:opacity-60"
      >
        {loading ? "Please wait…" : mode === "signup" ? "Create account" : "Log in"}
      </button>
    </form>
  );
}
