import assert from "node:assert/strict";
import { test } from "node:test";
import { safeNext } from "./redirect.ts";

test("sign-in returns voters to their poll, preserving search and fragment", () => {
  const destination = "/p/poll-1?source=event#results";

  assert.equal(safeNext(destination), destination);
});

test("sign-in falls back to the dashboard for absent or external destinations", () => {
  for (const destination of [
    undefined,
    null,
    "",
    "https://example.com/poll",
    "//example.com/poll",
    "/old/..//example.com/poll",
  ]) {
    assert.equal(safeNext(destination), "/dashboard");
  }
});
