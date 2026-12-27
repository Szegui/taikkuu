import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import LogoutButton from "./LogoutButton";

export default async function Header() {
  const user = await getSessionUser();
  const item = "inline-flex min-h-11 items-center rounded px-2.5 hover:bg-plum/10 sm:px-3";

  return (
    <header className="no-print bg-marigold">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-8">
        <Link href="/" className="font-display text-2xl">
          taikkuu
        </Link>
        <nav className="flex items-center font-medium">
          {user ? (
            <>
              <Link href="/tributes" className={item}>
                My eulogies
              </Link>
              <LogoutButton className={item} />
            </>
          ) : (
            <>
              <Link href="/login" className={item}>
                Log in
              </Link>
              <Link href="/signup" className={item}>
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
