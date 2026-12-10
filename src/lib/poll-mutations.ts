import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { db } from "@/lib/firebase/admin";
import { type Locale, messages } from "@/lib/i18n";
import { voteSelectionError } from "@/lib/poll-input";
import { readPoll, responseId } from "@/lib/polls";

const ALREADY_EXISTS = 6;

export async function insertPoll(
  ownerId: string,
  question: string,
  labels: string[],
) {
  const ref = await db.collection("polls").add({
    ownerId,
    question,
    options: labels.map((label, i) => ({ id: `o${i}`, label })),
    status: "draft",
    createdAt: FieldValue.serverTimestamp(),
  });

  return ref.id;
}

export function updateDraft(
  pollId: string,
  ownerId: string,
  question: string,
  labels: string[],
  locale: Locale,
) {
  const t = messages(locale);

  return db.runTransaction(async (transaction) => {
    const poll = await readPoll(pollId, transaction);

    if (!poll || poll.ownerId !== ownerId) {
      return { ok: false, message: t.pollNotFound };
    }

    if (poll.status !== "draft") {
      return { ok: false, message: t.onlyDraftsEditable };
    }

    transaction.update(db.collection("polls").doc(pollId), {
      question,
      options: labels.map((label, i) => ({ id: `o${i}`, label })),
    });

    return { ok: true, message: "" };
  });
}

export function deleteDraft(pollId: string, ownerId: string, locale: Locale) {
  const t = messages(locale);

  return db.runTransaction(async (transaction) => {
    const poll = await readPoll(pollId, transaction);

    if (!poll || poll.ownerId !== ownerId) {
      return { ok: false, message: t.pollNotFound };
    }

    if (poll.status !== "draft") return { ok: false, message: t.onlyDrafts };

    transaction.delete(db.collection("polls").doc(pollId));

    return { ok: true, message: "" };
  });
}

export function transitionPoll(
  pollId: string,
  ownerId: string,
  to: "open" | "closed",
  locale: Locale,
) {
  const t = messages(locale);
  const from = to === "open" ? "draft" : "open";

  return db.runTransaction(async (transaction) => {
    const poll = await readPoll(pollId, transaction);

    if (!poll || poll.ownerId !== ownerId) {
      return { ok: false, message: t.pollNotFound };
    }

    if (poll.status !== from) {
      return {
        ok: false,
        message: {
          draft: t.alreadyDraft,
          open: t.alreadyOpen,
          closed: t.alreadyClosed,
        }[poll.status],
      };
    }

    transaction.update(db.collection("polls").doc(pollId), {
      status: to,
      [`${to}At`]: FieldValue.serverTimestamp(),
    });
    const aggRef = db.collection("aggregates").doc(pollId);

    if (to === "open") {
      transaction.set(aggRef, {
        status: "open",
        total: 0,
        counts: Object.fromEntries(poll.options.map((o) => [o.id, 0])),
        hourly: {},
      });
    } else {
      transaction.update(aggRef, { status: to });
    }

    return { ok: true, message: to === "open" ? t.published : t.closedSuccess };
  });
}

export async function recordVote(
  pollId: string,
  uid: string,
  optionId: string,
  locale: Locale,
) {
  const t = messages(locale);
  const hour = new Date().toISOString().slice(0, 13).replace(/\D/g, "");

  try {
    return await db.runTransaction(async (transaction) => {
      const poll = await readPoll(pollId, transaction);
      const selectionError = voteSelectionError(poll, optionId, locale);

      if (selectionError) return { ok: false, message: selectionError };

      // Deterministic id + create() rejects a second vote from the same voter without an extra read.
      transaction.create(
        db.collection("responses").doc(responseId(pollId, uid)),
        {
          pollId,
          optionId,
          uid,
          createdAt: FieldValue.serverTimestamp(),
        },
      );
      transaction.update(db.collection("aggregates").doc(pollId), {
        total: FieldValue.increment(1),
        [`counts.${optionId}`]: FieldValue.increment(1),
        [`hourly.${hour}`]: FieldValue.increment(1),
      });

      return { ok: true, message: t.voteCounted };
    });
  } catch (err) {
    if (err instanceof Error && "code" in err && err.code === ALREADY_EXISTS) {
      return "duplicate" as const;
    }

    throw err;
  }
}
