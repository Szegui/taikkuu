import type { Metadata } from "next";
import Link from "next/link";
import AuthForm from "@/components/AuthForm";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <h1 className="font-display text-3xl">Welcome back</h1>
      <div className="mt-7">
        <AuthForm mode="login" />
      </div>
      <p className="mt-6">
        New here?{" "}
        <Link href="/signup" className="link font-medium">
          Create an account
        </Link>
      </p>
    </div>
  );
}
