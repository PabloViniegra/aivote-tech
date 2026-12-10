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

export async function readPoll(id: string, transaction?: Transaction) {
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
