import "server-only";
import type { Timestamp } from "firebase-admin/firestore";
import { cacheLife, cacheTag } from "next/cache";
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

export async function readPoll(id: string) {
  const snap = await db.collection("polls").doc(id).get();

  // SAFETY: polls are written only by the createPoll Server Action with this shape; client writes are denied by firestore.rules.
  return snap.exists ? toPoll(snap.id, snap.data() as PollDoc) : null;
}

// Question, options and owner never change after creation, so the content can be cached indefinitely.
// `status` here may be stale: live status comes from aggregates and writes re-read the poll.
export async function getPollContent(id: string) {
  "use cache";
  cacheLife("max");
  cacheTag(`poll:${id}`);

  return readPoll(id);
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
