import { type Locale, messages } from "./i18n.ts";
import type { Poll } from "./types";

export function parsePollDraft(formData: FormData, locale: Locale = "en") {
  const t = messages(locale);
  const question = String(formData.get("question") ?? "").trim();

  const labels = formData
    .getAll("option")
    .map((value) => String(value).trim())
    .filter(Boolean);

  if (!question || question.length > 200) {
    return {
      ok: false,
      field: "question",
      message: t.questionLengthError,
    } as const;
  }

  if (labels.length < 2 || labels.length > 10) {
    return {
      ok: false,
      field: "options",
      message: t.optionCountError,
    } as const;
  }

  if (labels.some((label) => label.length > 100)) {
    return {
      ok: false,
      field: "options",
      message: t.optionLengthError,
    } as const;
  }

  if (
    new Set(labels.map((label) => label.toLowerCase())).size !== labels.length
  ) {
    return {
      ok: false,
      field: "options",
      message: t.optionUniqueError,
    } as const;
  }

  return { ok: true, question, labels } as const;
}

export function voteSelectionError(
  poll: Poll | null,
  optionId: string,
  locale: Locale = "en",
) {
  const t = messages(locale);

  if (!poll || poll.status !== "open") {
    return t.notAcceptingVotes;
  }

  if (!poll.options.some((option) => option.id === optionId)) {
    return t.pickOption;
  }

  return null;
}
