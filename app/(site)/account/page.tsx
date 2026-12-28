import type { Metadata } from "next";
import { redirect } from "next/navigation";
import ActionForm from "@/components/ActionForm";
import { deleteAccount, updateName } from "@/lib/actions";
import { getSessionUser } from "@/lib/auth";
import { LIMITS } from "@/lib/limits";

export const metadata: Metadata = { title: "Your account" };

export default async function AccountPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  return (
    <div className="mx-auto max-w-xl px-4 py-14">
      <h1 className="font-display text-4xl">Your account</h1>
      {user.email && <p className="mt-3 text-plum-soft">{user.email}</p>}
      <div className="mt-8">
        <ActionForm action={updateName} submitLabel="Save name" savedMessage="Saved">
          <label className="flex flex-col gap-1.5">
            <span className="font-semibold">Your name</span>
            <span className="text-base text-plum-soft">Your letters are signed with it unless you change the signature.</span>
            <input name="name" required maxLength={LIMITS.name} defaultValue={user.display_name} className="field" />
          </label>
        </ActionForm>
      </div>
      <details className="mt-14 border-t border-rule pt-6">
        <summary className="cursor-pointer text-lg font-semibold">Delete my account</summary>
        <p className="mt-4">
          This removes your account and every letter you wrote, with the photos, recordings and other people’s messages in them.
          It can’t be undone.
        </p>
        <form action={deleteAccount} className="mt-4">
          <button className="btn border-pen text-pen hover:bg-pen hover:text-page">Delete it for good</button>
        </form>
      </details>
    </div>
  );
}
