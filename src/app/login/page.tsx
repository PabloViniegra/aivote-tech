import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInForm } from "@/components/auth-form";
import { AuthShell, FormSkeleton } from "@/components/auth-shell";

export const metadata: Metadata = { title: "Sign in · AIVote" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in"
      description="Vote on live polls, run your own and watch results arrive."
    >
      <Suspense fallback={<FormSkeleton />}>
        <LoginForm searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

async function LoginForm({
  searchParams,
}: Pick<PageProps<"/login">, "searchParams">) {
  const { next, verified } = await searchParams;

  return (
    <SignInForm
      next={Array.isArray(next) ? next[0] : next}
      verified={verified === "1"}
    />
  );
}
