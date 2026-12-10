import type { Metadata } from "next";
import { Suspense } from "react";
import { SignUpForm } from "@/components/auth-form";
import { AuthShell, FormSkeleton } from "@/components/auth-shell";

export const metadata: Metadata = { title: "Create account · AIVote" };

export default function RegisterPage({ searchParams }: PageProps<"/register">) {
  return (
    <AuthShell
      eyebrow="Step 1 of 2"
      title="Create your account"
      description="An account lets you vote once per poll and run polls of your own."
    >
      <Suspense fallback={<FormSkeleton />}>
        <RegisterForm searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

async function RegisterForm({
  searchParams,
}: Pick<PageProps<"/register">, "searchParams">) {
  const { next } = await searchParams;

  return <SignUpForm next={Array.isArray(next) ? next[0] : next} />;
}
