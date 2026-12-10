"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { parsePollDraft } from "@/lib/poll-input";
import { insertPoll, recordVote, transitionPoll } from "@/lib/poll-mutations";
import { getSessionUser } from "@/lib/session";
import type { ActionState } from "@/lib/types";

export async function createPoll(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getSessionUser();

  if (!user) redirect("/login");

  const draft = parsePollDraft(formData);

  if (!draft.ok) return draft;

  const pollId = await insertPoll(user.uid, draft.question, draft.labels);

  redirect(`/dashboard/${pollId}`);
}

async function transition(pollId: string, to: "open" | "closed") {
  const user = await getSessionUser();

  if (!user) return { ok: false, message: "Sign in again." };

  return transitionPoll(pollId, user.uid, to);
}

export async function publishPoll(pollId: string): Promise<ActionState> {
  return transition(pollId, "open");
}

export async function closePoll(pollId: string): Promise<ActionState> {
  return transition(pollId, "closed");
}

export async function vote(
  pollId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getSessionUser();

  if (!user) return { ok: false, message: "Sign in to vote." };

  if (!user.emailVerified) {
    return { ok: false, message: "Verify your email to vote." };
  }

  const optionId = String(formData.get("optionId") ?? "");
  const result = await recordVote(pollId, user.uid, optionId);

  if (result === "duplicate") {
    // Re-render the page so the server-read prior vote replaces the stale form.
    refresh();

    return { ok: false, message: "You have already voted in this poll." };
  }

  return result;
}
