import type { Metadata } from "next";
import Link from "next/link";
import AuthForm from "@/components/AuthForm";

export const metadata: Metadata = { title: "Sign up" };

export default function SignupPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <h1 className="font-display text-3xl">Create your account</h1>
      <p className="mt-2 text-plum-soft">
        Only the person organising a eulogy needs an account. The people you invite don’t.
      </p>
      <div className="mt-7">
        <AuthForm mode="signup" />
      </div>
      <p className="mt-6">
        Already have an account?{" "}
        <Link href="/login" className="link font-medium">
          Log in
        </Link>
      </p>
    </div>
  );
}
