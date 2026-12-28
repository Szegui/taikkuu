import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Letter from "@/components/Letter";
import { getSessionUser } from "@/lib/auth";
import { getOwnTribute, listContributions } from "@/lib/tributes";

export const metadata: Metadata = { title: "Preview" };

export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const tribute = await getOwnTribute((await params).id, user.id);
  if (!tribute) notFound();

  return (
    <>
      <p className="no-print bg-plum px-4 py-3 text-center text-page">
        Preview: only you can see this.{" "}
        <Link href={`/tributes/${tribute.id}`} className="link font-semibold">
          Back to your letter
        </Link>
      </p>
      <Letter tribute={tribute} contributions={await listContributions(tribute.id)} />
    </>
  );
}
