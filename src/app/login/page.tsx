import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Sign in · AIVote" };

export default function LoginPage() {
  return (
    <section className="mx-auto flex w-full max-w-auth flex-col gap-8 py-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
        <p className="text-muted">Manage your polls and watch results live.</p>
      </div>
      <AuthForm mode="signin" />
    </section>
  );
}
