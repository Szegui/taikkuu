"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

type Mode = "signup" | "login";

export default function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [alreadyJoined, setAlreadyJoined] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setAlreadyJoined(false);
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
        setAlreadyJoined(mode === "signup" && res.status === 409);
        setError(data.error || "Something went wrong. Please try again.");
        setLoading(false);
        return;
      }
      router.push(mode === "signup" ? "/tributes/new" : "/tributes");
      router.refresh();
    } catch {
      setError("Something went wrong. Please check your connection and try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {mode === "signup" && (
        <label className="flex flex-col gap-1.5">
          <span className="font-medium">Your name</span>
          <span className="text-base text-plum-soft">The people you invite will see this.</span>
          <input
            name="displayName"
            required
            maxLength={80}
            autoComplete="name"
            className="field"
          />
        </label>
      )}
      <label className="flex flex-col gap-1.5">
        <span className="font-medium">Email</span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          className="field"
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="font-medium">Password</span>
        <input
          name="password"
          type="password"
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          required
          minLength={mode === "signup" ? 8 : undefined}
          className="field"
        />
        {mode === "signup" && (
          <span className="text-base text-plum-soft">At least 8 characters.</span>
        )}
      </label>
      {error && (
        <p role="alert" className="font-medium text-pen">
          {error}{" "}
          {alreadyJoined && (
            <Link href="/login" className="link">
              Log in instead
            </Link>
          )}
        </p>
      )}
      <button
        type="submit"
        disabled={loading}
        className="btn btn-main mt-1"
      >
        {loading ? "Please wait…" : mode === "signup" ? "Create account" : "Log in"}
      </button>
    </form>
  );
}
