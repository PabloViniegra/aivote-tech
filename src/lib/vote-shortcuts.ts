export const LETTERS = "ABCDEFGHIJ";

const NON_TEXT_INPUT_TYPES = new Set([
  "radio",
  "checkbox",
  "button",
  "submit",
  "reset",
]);

export interface ShortcutTarget {
  readonly tagName: string;
  readonly isContentEditable: boolean;
  readonly type?: string;
}

export interface ShortcutKeyEvent {
  readonly key: string;
  readonly defaultPrevented: boolean;
  readonly repeat: boolean;
  readonly isComposing: boolean;
  readonly metaKey: boolean;
  readonly ctrlKey: boolean;
  readonly altKey: boolean;
  readonly target: ShortcutTarget | null;
}

function isEditableTarget(target: ShortcutTarget | null) {
  if (!target) return false;

  if (target.isContentEditable) return true;

  const tag = target.tagName.toUpperCase();

  if (tag === "TEXTAREA" || tag === "SELECT") return true;

  return (
    tag === "INPUT" &&
    !NON_TEXT_INPUT_TYPES.has((target.type ?? "text").toLowerCase())
  );
}

export function resolveVoteShortcutIndex(
  event: ShortcutKeyEvent,
  optionCount: number,
) {
  if (
    event.defaultPrevented ||
    event.repeat ||
    event.isComposing ||
    event.metaKey ||
    event.ctrlKey ||
    event.altKey ||
    isEditableTarget(event.target) ||
    event.key.length !== 1
  ) {
    return null;
  }

  const index = LETTERS.indexOf(event.key.toUpperCase());

  return index >= 0 && index < optionCount ? index : null;
}
