import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-line py-8 text-sm text-muted">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          Taikkuu — a message in a bottle. Connection is only possible when both people agree.
        </p>
        <Link href="/guidelines" className="underline hover:text-foreground">
          Community guidelines & safety
        </Link>
      </div>
    </footer>
  );
}
