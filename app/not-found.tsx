import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="font-display text-3xl">This link doesn’t lead anywhere</h1>
      <p className="mt-3 text-plum-soft">
        It may be incomplete, or the eulogy may have been deleted. Check the link with the person who sent it.
      </p>
      <Link href="/" className="btn btn-quiet mt-6">
        Go to the Taikkuu home page
      </Link>
    </main>
  );
}
