import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CreatePollForm } from "@/components/create-poll-form";
import { getSessionUser } from "@/lib/session";

export default function NewPollPage() {
  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">New poll</h1>
      <Suspense>
        <RequireUser />
      </Suspense>
      <CreatePollForm />
    </section>
  );
}

async function RequireUser() {
  if (!(await getSessionUser())) redirect("/login");

  return null;
}
