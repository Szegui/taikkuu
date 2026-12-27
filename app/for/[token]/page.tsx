import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Eulogy from "@/components/Eulogy";
import { getTributeByGift, listContributions } from "@/lib/tributes";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Something for you",
  description: "Words from people who care about you.",
  robots: { index: false, follow: false },
};

export default async function GiftPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const tribute = await getTributeByGift(token);
  if (!tribute) notFound();

  if (!tribute.given_at) {
    return (
      <main className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-3xl">This isn’t open right now</h1>
        <p className="mt-3 text-plum-soft">Please check with the person who sent you the link.</p>
      </main>
    );
  }
  return (
    <main>
      <Eulogy tribute={tribute} contributions={await listContributions(tribute.id)} access={`?gift=${token}`} />
    </main>
  );
}
