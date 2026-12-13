import { expect, test } from "@playwright/test";
import { initializeApp as initializeClient } from "firebase/app";
import {
  collection,
  connectFirestoreEmulator,
  doc,
  getFirestore as getClient,
  getDoc,
  getDocs,
  setDoc,
  terminate,
} from "firebase/firestore";
import { initializeApp } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";

const projectId = "demo-aivote";
const db = getFirestore(initializeApp({ projectId }));
const client = getClient(initializeClient({ projectId }));

connectFirestoreEmulator(client, "127.0.0.1", 8080);

test.afterAll(async () => {
  await terminate(client);
});

test("public clients can read one aggregate but cannot list, change results or read ballots", async () => {
  const aggregate = await db.collection("aggregates").add({ total: 3 });
  const ref = doc(client, aggregate.path);
  expect((await getDoc(ref)).data()).toEqual({ total: 3 });
  const denied = { code: "permission-denied" };
  await expect(getDocs(collection(client, "aggregates"))).rejects.toMatchObject(
    denied,
  );
  await expect(setDoc(ref, { total: 100 })).rejects.toMatchObject(denied);
  await expect(
    getDoc(doc(client, "responses", `${aggregate.id}_user`)),
  ).rejects.toMatchObject(denied);
});

test("concurrent votes update the option and UTC hour exactly once per response", async () => {
  const aggregate = await db
    .collection("aggregates")
    .add({ status: "open", total: 0, counts: { o0: 0, o1: 0 }, hourly: {} });

  const votes = db.batch();

  const responses = ["o0", "o1", "o0"].map((optionId, i) => {
    const ref = db.collection("responses").doc(`${aggregate.id}_${i}`);
    votes.create(ref, {
      pollId: aggregate.id,
      uid: String(i),
      optionId,
      counted: false,
      createdAt: Timestamp.fromMillis(Date.UTC(2026, 0, 1, 23, i + 58)),
    });

    return ref;
  });

  await votes.commit();
  await expect
    .poll(async () =>
      (await db.getAll(...responses)).every(
        (snap) => snap.get("counted") === true,
      ),
    )
    .toBe(true);
  expect((await aggregate.get()).data()).toEqual({
    status: "open",
    total: 3,
    counts: { o0: 2, o1: 1 },
    hourly: { "2026010123": 2, "2026010200": 1 },
  });
});
