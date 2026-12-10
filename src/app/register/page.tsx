import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Create account · AIVote" };

export default function RegisterPage() {
  return (
    <section className="mx-auto flex w-full max-w-auth flex-col gap-8 py-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">
          Create your account
        </h1>
        <p className="text-muted">
          You need an account to run polls. Voting never requires one.
        </p>
      </div>
      <AuthForm mode="signup" />
    </section>
  );
}
