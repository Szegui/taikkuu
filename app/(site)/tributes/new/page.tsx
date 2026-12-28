import type { Metadata } from "next";
import { redirect } from "next/navigation";
import LetterForm from "@/components/LetterForm";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Write to someone" };

export default async function NewLetterPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?to=new");

  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <h1 className="mb-10 font-display text-4xl leading-tight">Say it while they can read it</h1>
      <LetterForm userName={user.display_name} />
    </div>
  );
}
