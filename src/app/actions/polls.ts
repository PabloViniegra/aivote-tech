"use server";

import { refresh, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { FEATURED_POLLS } from "@/lib/featured";
import { localizedPath, loginPath, messages, parseLocale } from "@/lib/i18n";
import { parsePollDraft } from "@/lib/poll-input";
import {
  deleteDraft,
  insertPoll,
  recordVote,
  transitionPoll,
  updateDraft,
} from "@/lib/poll-mutations";
import {
  countActivePollsByOwner,
  MAX_ACTIVE_POLLS_PER_OWNER,
} from "@/lib/polls";
import { getSessionUser } from "@/lib/session";
import type { ActionState } from "@/lib/types";

const FEATURED_IDS = new Set(FEATURED_POLLS.map((p) => p.id));

export async function createPoll(
  language: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getSessionUser();

  const locale = parseLocale(language);

  if (!user) redirect(loginPath(locale, "/dashboard/new"));

  const draft = parsePollDraft(formData, locale);

  if (!draft.ok) return draft;

  if ((await countActivePollsByOwner(user.uid)) >= MAX_ACTIVE_POLLS_PER_OWNER) {
    return { ok: false, message: messages(locale).pollLimitReached };
  }

  const pollId = await insertPoll(user.uid, draft.question, draft.labels);

  if (formData.get("intent") === "publish") {
    // The draft already exists; a failed publish must still land on it, or a retry would create a duplicate.
    await transitionPoll(pollId, user.uid, "open", locale).catch(() => null);
  }

  redirect(localizedPath(locale, `/dashboard/${pollId}`));
}

export async function updatePoll(
  language: string,
  pollId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getSessionUser();

  const locale = parseLocale(language);

  if (!user) redirect(loginPath(locale, `/dashboard/${pollId}/edit`));

  const draft = parsePollDraft(formData, locale);

  if (!draft.ok) return draft;

  const result = await updateDraft(
    pollId,
    user.uid,
    draft.question,
    draft.labels,
    locale,
  );

  if (!result.ok) return result;

  redirect(localizedPath(locale, `/dashboard/${pollId}`));
}

async function transition(
  pollId: string,
  to: "open" | "closed",
  language: string,
) {
  const locale = parseLocale(language);
  const t = messages(locale);
  const user = await getSessionUser();

  if (!user) return { ok: false, message: t.signInAgainError };

  return transitionPoll(pollId, user.uid, to, locale);
}

export async function publishPoll(
  pollId: string,
  language: string,
): Promise<ActionState> {
  return transition(pollId, "open", language);
}

export async function closePoll(
  pollId: string,
  language: string,
): Promise<ActionState> {
  return transition(pollId, "closed", language);
}

export async function deletePoll(
  pollId: string,
  language: string,
): Promise<ActionState> {
  const locale = parseLocale(language);
  const user = await getSessionUser();

  if (!user) return { ok: false, message: messages(locale).signInAgainError };

  const result = await deleteDraft(pollId, user.uid, locale);

  if (!result.ok) return result;

  redirect(localizedPath(locale, "/dashboard"));
}

export async function vote(
  pollId: string,
  language: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getSessionUser();

  const locale = parseLocale(language);
  const t = messages(locale);

  if (!user) return { ok: false, message: t.signInToVoteError };

  if (!user.emailVerified) {
    return { ok: false, message: t.verifyToVoteError };
  }

  const optionId = String(formData.get("optionId") ?? "");
  const result = await recordVote(pollId, user.uid, optionId, locale);

  if (result === "duplicate") {
    // Re-render the page so the server-read prior vote replaces the stale form.
    refresh();

    if (FEATURED_IDS.has(pollId)) {
      revalidatePath("/[locale]", "page");
    }

    return { ok: false, message: t.alreadyVoted };
  }

  if (result.ok && FEATURED_IDS.has(pollId)) {
    revalidatePath("/[locale]", "page");
  }

  return result;
}
