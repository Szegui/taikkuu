import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import LogoutButton from "./LogoutButton";

export default async function Header() {
  const user = await getSessionUser();

  return (
    <header className="border-b border-line bg-paper/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" className="font-display text-xl tracking-tight text-ocean">
          taikkuu
        </Link>
        <nav className="flex items-center gap-1 text-sm sm:gap-2">
          <Link
            href="/sea"
            className="rounded-full px-3 py-1.5 text-foreground/80 hover:bg-black/5"
          >
            The sea
          </Link>
          <Link
            href="/write"
            className="rounded-full px-3 py-1.5 text-foreground/80 hover:bg-black/5"
          >
            Write a thank you
          </Link>
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="rounded-full px-3 py-1.5 text-foreground/80 hover:bg-black/5"
              >
                My bottles
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-3 py-1.5 text-foreground/80 hover:bg-black/5"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-full bg-ocean px-3.5 py-1.5 text-paper hover:bg-ocean-light"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
