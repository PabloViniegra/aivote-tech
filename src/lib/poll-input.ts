import type { Poll } from "./types";

export function parsePollDraft(formData: FormData) {
  const question = String(formData.get("question") ?? "").trim();

  const labels = formData
    .getAll("option")
    .map((value) => String(value).trim())
    .filter(Boolean);

  if (!question || question.length > 200) {
    return {
      ok: false,
      message: "Question must be 1–200 characters.",
    } as const;
  }

  if (labels.length < 2 || labels.length > 10) {
    return { ok: false, message: "Add between 2 and 10 options." } as const;
  }

  if (labels.some((label) => label.length > 100)) {
    return {
      ok: false,
      message: "Options must be at most 100 characters.",
    } as const;
  }

  if (
    new Set(labels.map((label) => label.toLowerCase())).size !== labels.length
  ) {
    return { ok: false, message: "Options must be unique." } as const;
  }

  return { ok: true, question, labels } as const;
}

export function voteSelectionError(poll: Poll | null, optionId: string) {
  if (!poll || poll.status !== "open") {
    return "This poll is not accepting votes.";
  }

  if (!poll.options.some((option) => option.id === optionId)) {
    return "Pick an option.";
  }

  return null;
}
