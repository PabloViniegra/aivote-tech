import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CreatePollForm } from "@/components/create-poll-form";
import { getSessionUser } from "@/lib/session";

export default function NewPollPage() {
  return (
    <section className="mx-auto flex w-full max-w-page flex-col gap-8">
      <div className="flex flex-col gap-3">
        <Link
          href="/dashboard"
          className="self-start text-sm text-muted hover:text-foreground"
        >
          ← My polls
        </Link>
        <span className="eyebrow">New poll</span>
        <h1 className="text-3xl font-semibold tracking-tight">
          What do you want to ask?
        </h1>
        <p className="text-muted">
          Polls start as drafts. The question and options are locked once the
          draft is created.
        </p>
      </div>
      <Suspense>
        <RequireUser />
      </Suspense>
      <CreatePollForm />
    </section>
  );
}

async function RequireUser() {
  if (!(await getSessionUser())) redirect("/login?next=/dashboard/new");

  return null;
}
