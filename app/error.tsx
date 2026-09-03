"use client";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center sm:px-6">
      <h1 className="font-display text-2xl text-ocean">Something went sideways</h1>
      <p className="mt-3 text-foreground/70">{error.message || "Please try again."}</p>
      <button
        onClick={reset}
        className="mt-6 rounded-full bg-ocean px-5 py-2.5 font-medium text-paper hover:bg-ocean-light"
      >
        Try again
      </button>
    </div>
  );
}
