import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { isConfigured } from "@/lib/providers";

export const metadata: Metadata = { title: "Sign in" };

const PROBLEMS: Record<string, string> = {
  cancelled: "Sign-in was cancelled. You can try again whenever you like.",
  failed: "We couldn’t sign you in. Please try again.",
  "other-account": "That email address already belongs to another Taikkuu account. Try the other sign-in button.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ to?: string; problem?: string }>;
}) {
  const { to, problem } = await searchParams;
  if (await getSessionUser()) redirect(to === "new" ? "/tributes/new" : "/tributes");

  const query = to === "new" ? "?to=new" : "";
  const google = isConfigured("google");
  const facebook = isConfigured("facebook");
  const message = problem && Object.hasOwn(PROBLEMS, problem) ? PROBLEMS[problem] : null;

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <h1 className="font-display text-4xl">{to === "new" ? "First, sign in" : "Sign in"}</h1>
      <p className="mt-3 text-plum-soft">
        This keeps your letters private to you. The person you write to doesn’t need to sign in.
      </p>
      {message && (
        <p role="alert" className="mt-6 font-medium text-pen">
          {message}
        </p>
      )}
      {/* Plain links: these leave the site, so they must not be prefetched. */}
      <div className="mt-8 flex flex-col gap-3">
        {google && (
          <a href={`/api/auth/google${query}`} className="btn btn-quiet gap-3 text-lg">
            <svg viewBox="0 0 48 48" className="size-5" aria-hidden="true">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
            </svg>
            Continue with Google
          </a>
        )}
        {facebook && (
          <a href={`/api/auth/facebook${query}`} className="btn btn-quiet gap-3 text-lg">
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
              <circle cx="12" cy="12" r="12" fill="#0866FF" />
              <path fill="#fff" d="M16.67 15.47 17.2 12h-3.33V9.75c0-.95.47-1.88 1.96-1.88h1.51V4.92s-1.37-.23-2.69-.23c-2.74 0-4.53 1.66-4.53 4.67V12H7.08v3.47h3.04v8.38a12.1 12.1 0 0 0 3.75 0v-8.38h2.8z" />
            </svg>
            Continue with Facebook
          </a>
        )}
        {!google && !facebook && <p>Sign-in isn’t switched on yet. Please come back soon.</p>}
      </div>
    </div>
  );
}
