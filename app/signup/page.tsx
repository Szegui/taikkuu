import Link from "next/link";
import AuthForm from "@/components/AuthForm";

export default function SignupPage() {
  return (
    <div className="mx-auto max-w-sm px-4 py-14 sm:px-6">
      <h1 className="font-display text-2xl text-ocean">Create your account</h1>
      <p className="mt-2 text-sm text-foreground/70">
        You&rsquo;ll need this to write bottles, claim one, and open conversations.
      </p>
      <div className="mt-6">
        <AuthForm mode="signup" />
      </div>
      <p className="mt-4 text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="text-tide underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
