"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="font-display text-3xl">Something went wrong on our side</h1>
      <p className="mt-3 text-plum-soft">Nothing you saved is lost. Please try again in a moment.</p>
      <button onClick={reset} className="btn btn-main mt-6">
        Try again
      </button>
    </main>
  );
}
