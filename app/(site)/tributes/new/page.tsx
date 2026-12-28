import type { Metadata } from "next";
import { redirect } from "next/navigation";
import ActionForm from "@/components/ActionForm";
import TributeFields from "@/components/TributeFields";
import { createTribute } from "@/lib/actions";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Start a living eulogy" };

export default async function NewTributePage() {
  if (!(await getSessionUser())) redirect("/login?to=new");

  return (
    <div className="mx-auto max-w-xl px-4 py-14">
      <h1 className="font-display text-4xl">Start a living eulogy</h1>
      <p className="mt-3 mb-9 text-plum-soft">Only the name is needed. You can change everything later.</p>
      <ActionForm action={createTribute} submitLabel="Create and get the invitation link">
        <TributeFields />
      </ActionForm>
    </div>
  );
}
