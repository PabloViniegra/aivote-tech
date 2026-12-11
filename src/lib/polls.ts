import "server-only";
import type { Timestamp, Transaction } from "firebase-admin/firestore";
import { db } from "@/lib/firebase/admin";
import type { Poll, PollStatus } from "@/lib/types";

type PollDoc = {
  ownerId: string;
  question: string;
  options: Poll["options"];
  status: PollStatus;
  createdAt: Timestamp;
};

function toPoll(id: string, data: PollDoc): Poll {
  return {
    id,
    ownerId: data.ownerId,
    question: data.question,
    options: data.options,
    status: data.status,
    createdAt: data.createdAt.toMillis(),
  };
}

// Rejects ids Firestore treats as reserved or invalid (e.g. "__x__") so a crafted URL is a miss, not a server error.
const POLL_ID = /^(?!__.*__$)[A-Za-z0-9_-]{1,128}$/;

export async function readPoll(id: string, transaction?: Transaction) {
  if (!POLL_ID.test(id)) return null;

  const ref = db.collection("polls").doc(id);
  const snap = await (transaction ? transaction.get(ref) : ref.get());

  // SAFETY: polls are written only by the createPoll Server Action with this shape; client writes are denied by firestore.rules.
  return snap.exists ? toPoll(snap.id, snap.data() as PollDoc) : null;
}

export async function listPollsByOwner(ownerId: string) {
  const snap = await db
    .collection("polls")
    .where("ownerId", "==", ownerId)
    .orderBy("createdAt", "desc")
    .limit(50)
    .get();

  // SAFETY: polls are written only by the createPoll Server Action with this shape; client writes are denied by firestore.rules.
  return snap.docs.map((d) => toPoll(d.id, d.data() as PollDoc));
}

export const MAX_ACTIVE_POLLS_PER_OWNER = 50;

export async function countActivePollsByOwner(ownerId: string) {
  const snap = await db
    .collection("polls")
    .where("ownerId", "==", ownerId)
    .where("status", "in", ["draft", "open"])
    .count()
    .get();

  return snap.data().count;
}

const POLL_STATUSES: PollStatus[] = ["open", "draft", "closed"];

export async function countPollsByStatus(ownerId: string) {
  const owned = db.collection("polls").where("ownerId", "==", ownerId);

  const counts = await Promise.all(
    POLL_STATUSES.map(async (status) => {
      const snap = await owned.where("status", "==", status).count().get();

      return [status, snap.data().count] as const;
    }),
  );

  return new Map<PollStatus, number>(counts);
}

export async function readTotals(pollIds: string[]) {
  if (!pollIds.length) return new Map<string, number>();

  const snaps = await db.getAll(
    ...pollIds.map((id) => db.collection("aggregates").doc(id)),
  );

  // SAFETY: aggregates are written only by poll Server Actions and the countVote Cloud Function with a numeric total; client writes are denied by firestore.rules.
  return new Map(snaps.map((s) => [s.id, (s.get("total") as number) ?? 0]));
}

export function responseId(pollId: string, uid: string) {
  return `${pollId}_${uid}`;
}

export async function readVotedOptionId(pollId: string, uid: string) {
  const snap = await db
    .collection("responses")
    .doc(responseId(pollId, uid))
    .get();

  // SAFETY: responses are written only by the vote Server Action with a string optionId; client writes are denied by firestore.rules.
  return snap.exists ? (snap.get("optionId") as string) : null;
}

export async function readVotedOptionIds(pollIds: string[], uid: string) {
  if (!pollIds.length) return new Map<string, string>();

  const snaps = await db.getAll(
    ...pollIds.map((pollId) =>
      db.collection("responses").doc(responseId(pollId, uid)),
    ),
  );

  const voted = new Map<string, string>();

  for (const [i, snap] of snaps.entries()) {
    if (snap.exists) {
      // SAFETY: responses are written only by the vote Server Action with a string optionId; client writes are denied by firestore.rules.
      voted.set(pollIds[i], snap.get("optionId") as string);
    }
  }

  return voted;
}
