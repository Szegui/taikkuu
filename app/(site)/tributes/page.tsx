import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { listTributes } from "@/lib/tributes";

export const metadata: Metadata = { title: "My letters" };

export default async function TributesPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const tributes = await listTributes(user.id);

  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-4xl">My letters</h1>
        {tributes.length > 0 && (
          <Link href="/tributes/new" className="btn btn-main">
            Write another
          </Link>
        )}
      </div>

      {tributes.length === 0 ? (
        <div className="mt-8 rounded-lg bg-mist p-8">
          <p className="text-lg">Think of someone you’d have a lot to say about. Tell them.</p>
          <Link href="/tributes/new" className="btn btn-main mt-5">
            Write to someone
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
                    t.given_at ? "Link is on" : "Only you can see it",
                    t.waiting > 0 && `${t.waiting} new ${t.waiting === 1 ? "message" : "messages"} to read`,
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
