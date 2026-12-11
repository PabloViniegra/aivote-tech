import assert from "node:assert/strict";
import { test } from "node:test";
import {
  resolveVoteShortcutIndex,
  type ShortcutKeyEvent,
  type ShortcutTarget,
} from "./vote-shortcuts.ts";

function keyEvent(
  key: string,
  overrides: Partial<ShortcutKeyEvent> = {},
): ShortcutKeyEvent {
  return {
    key,
    defaultPrevented: false,
    repeat: false,
    isComposing: false,
    metaKey: false,
    ctrlKey: false,
    altKey: false,
    target: { tagName: "BODY", isContentEditable: false },
    ...overrides,
  };
}

test("resolves lowercase and uppercase letters when focus is outside the fieldset", () => {
  const nonEditableTargets: (ShortcutTarget | null)[] = [
    null,
    { tagName: "BODY", isContentEditable: false },
    { tagName: "BUTTON", isContentEditable: false },
    { tagName: "A", isContentEditable: false },
    { tagName: "SUMMARY", isContentEditable: false },
    { tagName: "INPUT", type: "radio", isContentEditable: false },
    { tagName: "INPUT", type: "submit", isContentEditable: false },
  ];

  for (const target of nonEditableTargets) {
    assert.equal(resolveVoteShortcutIndex(keyEvent("a", { target }), 4), 0);
    assert.equal(resolveVoteShortcutIndex(keyEvent("D", { target }), 4), 3);
  }
});

test("supports up to ten options (A–J) and ignores out-of-range or non-letter keys", () => {
  assert.equal(resolveVoteShortcutIndex(keyEvent("j"), 10), 9);

  for (const key of ["d", "D", "z", "1", " ", "Enter", "ArrowDown", ""]) {
    assert.equal(resolveVoteShortcutIndex(keyEvent(key), 3), null);
  }

  assert.equal(resolveVoteShortcutIndex(keyEvent("a"), 0), null);
});

test("ignores modified, repeated, composing, and already-prevented key events", () => {
  const ignoredEvents = [
    keyEvent("a", { ctrlKey: true }),
    keyEvent("a", { metaKey: true }),
    keyEvent("a", { altKey: true }),
    keyEvent("a", { repeat: true }),
    keyEvent("a", { isComposing: true }),
    keyEvent("a", { defaultPrevented: true }),
  ];

  for (const event of ignoredEvents) {
    assert.equal(resolveVoteShortcutIndex(event, 4), null);
  }
});

test("ignores key presses while typing inside editable elements", () => {
  const editableTargets: ShortcutTarget[] = [
    { tagName: "INPUT", type: "text", isContentEditable: false },
    { tagName: "INPUT", type: "email", isContentEditable: false },
    { tagName: "INPUT", type: "search", isContentEditable: false },
    { tagName: "INPUT", isContentEditable: false },
    { tagName: "TEXTAREA", isContentEditable: false },
    { tagName: "SELECT", isContentEditable: false },
    { tagName: "DIV", isContentEditable: true },
  ];

  for (const target of editableTargets) {
    assert.equal(resolveVoteShortcutIndex(keyEvent("a", { target }), 4), null);
  }
});
