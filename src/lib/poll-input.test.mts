import assert from "node:assert/strict";
import { test } from "node:test";
import { parsePollDraft, voteSelectionError } from "./poll-input.ts";
import type { Poll } from "./types.ts";

function draftForm(question: string, ...options: string[]) {
  const form = new FormData();
  form.set("question", question);

  for (const option of options) {
    form.append("option", option);
  }

  return form;
}

test("a draft trims its question and options and ignores blank rows", () => {
  const form = draftForm("  Use AI?  ", " Daily ", "  ", " Never ");

  assert.deepEqual(parsePollDraft(form), {
    ok: true,
    question: "Use AI?",
    labels: ["Daily", "Never"],
  });
});

test("a draft accepts a one-character question and the maximum question length", () => {
  for (const question of ["?", "?".repeat(200)]) {
    assert.equal(parsePollDraft(draftForm(question, "Yes", "No")).ok, true);
  }
});

test("a draft rejects blank and oversized questions", () => {
  for (const question of ["  ", "?".repeat(201)]) {
    assert.deepEqual(parsePollDraft(draftForm(question, "Yes", "No")), {
      ok: false,
      field: "question",
      message: "Enter a question with 1 to 200 characters.",
    });
  }
});

test("a draft accepts ten options and rejects eleven", () => {
  const options = Array.from(
    { length: 10 },
    (_, index) => `Option ${index + 1}`,
  );

  assert.equal(parsePollDraft(draftForm("Use AI?", ...options)).ok, true);
  assert.deepEqual(parsePollDraft(draftForm("Use AI?", ...options, "Other")), {
    ok: false,
    field: "options",
    message: "Add between 2 and 10 options.",
  });
});

test("a draft requires two nonblank options", () => {
  assert.deepEqual(parsePollDraft(draftForm("Use AI?", "Yes", " ")), {
    ok: false,
    field: "options",
    message: "Add between 2 and 10 options.",
  });
});

test("an option can contain 100 characters but cannot contain 101", () => {
  const label = "A".repeat(100);

  assert.equal(parsePollDraft(draftForm("Use AI?", label, "No")).ok, true);
  assert.deepEqual(parsePollDraft(draftForm("Use AI?", `${label}A`, "No")), {
    ok: false,
    field: "options",
    message: "Options must be at most 100 characters.",
  });
});

test("a draft rejects options that differ only in case or surrounding whitespace", () => {
  assert.deepEqual(parsePollDraft(draftForm("Use AI?", " Daily", "daily ")), {
    ok: false,
    field: "options",
    message: "Options must be unique.",
  });
});

const openPoll: Poll = {
  id: "poll-1",
  ownerId: "owner-1",
  question: "Use AI?",
  options: [
    { id: "o0", label: "Daily" },
    { id: "o1", label: "Never" },
  ],
  status: "open",
  createdAt: 0,
};

test("only options belonging to an open poll can be selected", () => {
  assert.equal(voteSelectionError(openPoll, "o1"), null);

  for (const optionId of ["", "o2"]) {
    assert.equal(voteSelectionError(openPoll, optionId), "Pick an option.");
  }
});

test("missing, draft and closed polls reject votes even with a valid option ID", () => {
  const unavailablePolls: (Poll | null)[] = [
    null,
    { ...openPoll, status: "draft" },
    { ...openPoll, status: "closed" },
  ];

  for (const poll of unavailablePolls) {
    assert.equal(
      voteSelectionError(poll, "o1"),
      "This poll is not accepting votes.",
    );
  }
});
