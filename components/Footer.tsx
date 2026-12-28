import Link from "next/link";

export default function Footer() {
  return (
    <footer className="no-print mt-20 border-t border-rule py-8 text-base text-plum-soft">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>Taikkuu means “thank you” in Iñupiaq, a language of northern Alaska.</p>
        <Link href="/privacy" className="link">
          How your words are kept private
        </Link>
      </div>
    </footer>
  );
}
