import assert from "node:assert/strict";
import { test } from "node:test";
import { signInSchema, signUpSchema } from "./auth-schemas.ts";

const registration = {
  name: " Ada ",
  email: " voter@example.com ",
  password: "á1234567",
  confirm: "á1234567",
};

test("registration trims names and emails and accepts a Unicode letter in the password", () => {
  assert.deepEqual(signUpSchema.parse(registration), {
    ...registration,
    name: "Ada",
    email: "voter@example.com",
  });
});

test("registration requires at least eight characters, a letter and a number", () => {
  for (const password of ["Abcdef1", "12345678", "Abcdefgh"]) {
    const result = signUpSchema.safeParse({
      ...registration,
      password,
      confirm: password,
    });

    assert.equal(result.success, false);
    assert.deepEqual(
      result.error.issues.map((issue) => issue.path),
      [["password"]],
    );
  }
});

test("a mismatched password is reported on the confirmation field", () => {
  const result = signUpSchema.safeParse({
    ...registration,
    confirm: "different1",
  });

  assert.equal(result.success, false);
  assert.deepEqual(
    result.error.issues.map((issue) => issue.path),
    [["confirm"]],
  );
});

test("sign-in accepts existing passwords independently of registration rules", () => {
  assert.deepEqual(
    signInSchema.parse({ email: registration.email, password: " old " }),
    { email: "voter@example.com", password: " old " },
  );
});

test("sign-in reports malformed email and missing password on their fields", () => {
  const result = signInSchema.safeParse({ email: "voter", password: "" });

  assert.equal(result.success, false);
  assert.deepEqual(
    result.error.issues.map((issue) => issue.path),
    [["email"], ["password"]],
  );
});
