import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { formatDate, listTributes } from "@/lib/tributes";

export const metadata: Metadata = { title: "My eulogies" };

export default async function TributesPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const tributes = await listTributes(user.id);

  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-4xl">My eulogies</h1>
        {tributes.length > 0 && (
          <Link href="/tributes/new" className="btn btn-main">
            Start another
          </Link>
        )}
      </div>

      {tributes.length === 0 ? (
        <div className="mt-8 rounded-lg bg-mist p-8">
          <p className="text-lg">Think of someone whose eulogy you’d know how to begin. Start there.</p>
          <Link href="/tributes/new" className="btn btn-main mt-5">
            Start a living eulogy
          </Link>
        </div>
      ) : (
        <ul className="mt-8 divide-y divide-rule border-y border-rule">
          {tributes.map((t) => (
            <li key={t.id}>
              <Link href={`/tributes/${t.id}`} className="block px-2 py-5 hover:bg-marigold-soft">
                <span className="font-display text-2xl">{t.recipient_name}</span>
                <span className="mt-1 block text-plum-soft">
                  {[
                    t.occasion,
                    t.give_on && formatDate(t.give_on),
                    t.given_at ? "Given" : `${t.included} ready`,
                    t.waiting > 0 && `${t.waiting} to read`,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
