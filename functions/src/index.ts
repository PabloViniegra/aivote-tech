import { initializeApp } from "firebase-admin/app";
import {
  FieldValue,
  getFirestore,
  type Timestamp,
} from "firebase-admin/firestore";
import { onDocumentCreated } from "firebase-functions/v2/firestore";

const db = getFirestore(initializeApp());

type ResponseDoc = {
  pollId: string;
  optionId: string;
  createdAt: Timestamp;
  counted?: boolean;
};

// Votes only create responses/{pollId}_{uid}; counting here keeps aggregate contention off the voter's request.
export const countVote = onDocumentCreated(
  {
    document: "responses/{responseId}",
    region: "europe-southwest1",
    retry: true,
  },
  async (event) => {
    if (!event.data) return;

    const ref = event.data.ref;

    // Triggers are at-least-once; the counted flag makes a redelivered event a no-op.
    // Responses without the flag were already counted inline by the pre-function app, so only explicit false is counted.
    await db.runTransaction(async (transaction) => {
      const snap = await transaction.get(ref);
      // SAFETY: responses are written only by the vote Server Action with this shape; client writes are denied by firestore.rules.
      const response = snap.data() as ResponseDoc | undefined;

      if (response?.counted !== false) return;

      const hour = response.createdAt
        .toDate()
        .toISOString()
        .slice(0, 13)
        .replace(/\D/g, "");

      transaction.update(db.collection("aggregates").doc(response.pollId), {
        total: FieldValue.increment(1),
        [`counts.${response.optionId}`]: FieldValue.increment(1),
        [`hourly.${hour}`]: FieldValue.increment(1),
      });
      transaction.update(ref, { counted: true });
    });
  },
);
