"use server";

import { FieldValue } from "firebase-admin/firestore";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/firebase/admin";
import { readPoll } from "@/lib/polls";
import { getSessionUser } from "@/lib/session";
import type { ActionState, PollStatus } from "@/lib/types";

const VOTER_COOKIE = "voter";
const ALREADY_EXISTS = 6;

export async function createPoll(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getSessionUser();

  if (!user) redirect("/login");

  const question = String(formData.get("question") ?? "").trim();

  const labels = formData
    .getAll("option")
    .map((v) => String(v).trim())
    .filter(Boolean);

  if (!question || question.length > 200) {
    return { ok: false, message: "Question must be 1–200 characters." };
  }

  if (labels.length < 2 || labels.length > 10) {
    return { ok: false, message: "Add between 2 and 10 options." };
  }

  if (labels.some((l) => l.length > 100)) {
    return { ok: false, message: "Options must be at most 100 characters." };
  }

  if (new Set(labels.map((l) => l.toLowerCase())).size !== labels.length) {
    return { ok: false, message: "Options must be unique." };
  }

  const ref = await db.collection("polls").add({
    ownerId: user.uid,
    question,
    options: labels.map((label, i) => ({ id: `o${i}`, label })),
    status: "draft",
    createdAt: FieldValue.serverTimestamp(),
  });

  redirect(`/dashboard/${ref.id}`);
}

async function transition(pollId: string, from: PollStatus, to: PollStatus) {
  const user = await getSessionUser();

  if (!user) return { ok: false, message: "Sign in again." };

  const poll = await readPoll(pollId);

  if (!poll || poll.ownerId !== user.uid) {
    return { ok: false, message: "Poll not found." };
  }

  if (poll.status !== from) {
    return { ok: false, message: `Poll is already ${poll.status}.` };
  }

  const batch = db.batch();
  batch.update(db.collection("polls").doc(pollId), {
    status: to,
    [`${to}At`]: FieldValue.serverTimestamp(),
  });
  const aggRef = db.collection("aggregates").doc(pollId);

  if (to === "open") {
    batch.set(aggRef, {
      status: "open",
      total: 0,
      counts: Object.fromEntries(poll.options.map((o) => [o.id, 0])),
      hourly: {},
    });
  } else {
    batch.update(aggRef, { status: to });
  }

  await batch.commit();

  return { ok: true, message: to === "open" ? "Published." : "Closed." };
}

export async function publishPoll(pollId: string): Promise<ActionState> {
  return transition(pollId, "draft", "open");
}

export async function closePoll(pollId: string): Promise<ActionState> {
  return transition(pollId, "open", "closed");
}

export async function vote(
  pollId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const optionId = String(formData.get("optionId") ?? "");
  const poll = await readPoll(pollId);

  if (!poll || poll.status !== "open") {
    return { ok: false, message: "This poll is not accepting votes." };
  }

  if (!poll.options.some((o) => o.id === optionId)) {
    return { ok: false, message: "Pick an option." };
  }

  const user = await getSessionUser();
  const jar = await cookies();
  let voterKey = user?.uid ?? jar.get(VOTER_COOKIE)?.value;

  if (!voterKey) {
    voterKey = crypto.randomUUID();
    jar.set(VOTER_COOKIE, voterKey, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 365 * 24 * 60 * 60,
    });
  }

  const hour = new Date().toISOString().slice(0, 13).replace(/\D/g, "");
  const batch = db.batch();
  // Deterministic id + create() rejects a second vote from the same voter without an extra read.
  batch.create(db.collection("responses").doc(`${pollId}_${voterKey}`), {
    pollId,
    optionId,
    uid: user?.uid ?? null,
    createdAt: FieldValue.serverTimestamp(),
  });
  batch.update(db.collection("aggregates").doc(pollId), {
    total: FieldValue.increment(1),
    [`counts.${optionId}`]: FieldValue.increment(1),
    [`hourly.${hour}`]: FieldValue.increment(1),
  });

  try {
    await batch.commit();
  } catch (err) {
    if (err instanceof Error && "code" in err && err.code === ALREADY_EXISTS) {
      return { ok: false, message: "You have already voted in this poll." };
    }

    throw err;
  }

  return { ok: true, message: "Thanks, your vote was counted." };
}
