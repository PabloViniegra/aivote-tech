import { initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { FEATURED_POLLS } from "../src/lib/featured.ts";

const ALREADY_EXISTS = 6;
const ownerId = process.env.FEATURED_OWNER_UID ?? "aivote";
const db = getFirestore(initializeApp());

for (const poll of FEATURED_POLLS) {
  const options = poll.options.map((label, i) => {
    const icon = poll.optionIcons?.[i];

    return icon ? { id: `o${i}`, label, icon } : { id: `o${i}`, label };
  });

  const batch = db.batch();

  batch.create(db.collection("polls").doc(poll.id), {
    ownerId,
    question: poll.question,
    options,
    status: "open",
    createdAt: FieldValue.serverTimestamp(),
    openAt: FieldValue.serverTimestamp(),
  });
  batch.create(db.collection("aggregates").doc(poll.id), {
    status: "open",
    total: 0,
    counts: Object.fromEntries(options.map((o) => [o.id, 0])),
    hourly: {},
  });

  try {
    await batch.commit();
    console.log(`created ${poll.id}`);
  } catch (err) {
    if (err instanceof Error && "code" in err && err.code === ALREADY_EXISTS) {
      console.log(`skipped ${poll.id} (already exists)`);
      continue;
    }

    throw err;
  }
}
