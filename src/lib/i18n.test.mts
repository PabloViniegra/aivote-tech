import assert from "node:assert/strict";
import { test } from "node:test";
import { authSchemas } from "./auth-schemas.ts";
import {
  isLocale,
  localizedPath,
  loginPath,
  messages,
  parseLocale,
} from "./i18n.ts";
import { parsePollDraft } from "./poll-input.ts";
import { safeNext } from "./redirect.ts";

test("locale parsing accepts English and Spanish and defaults unsupported languages to English", () => {
  assert.equal(isLocale("en"), true);
  assert.equal(isLocale("es"), true);
  assert.equal(isLocale("fr"), false);
  assert.equal(parseLocale("es"), "es");
  assert.equal(parseLocale("fr"), "en");
});

test("sign-in keeps the poll language and encodes the return destination", () => {
  const destination = "/p/example?source=talk#results";
  const url = new URL(loginPath("es", destination), "https://example.test");

  assert.equal(url.pathname, "/es/login");
  assert.equal(url.searchParams.get("next"), destination);
});

test("changing language keeps a shared poll destination and its query and fragment", () => {
  const path = "/p/example?source=talk#results";
  assert.equal(localizedPath("es", path), "/es/p/example?source=talk#results");
  assert.equal(
    localizedPath("en", localizedPath("es", path)),
    "/en/p/example?source=talk#results",
  );
  assert.equal(localizedPath("es", safeNext("//example.com")), "/es/dashboard");
});

test("authentication and poll validation return messages for the selected language", () => {
  const locale = "es";
  const t = messages(locale);

  const credentials = authSchemas[locale].signIn.safeParse({
    email: "",
    password: "",
  });

  assert.equal(credentials.success, false);
  assert.deepEqual(
    credentials.error.issues.map(({ message }) => message),
    [t.enterEmail, t.enterPassword],
  );
  assert.deepEqual(parsePollDraft(new FormData(), locale), {
    ok: false,
    field: "question",
    message: t.questionLengthError,
  });
});

test("English and Spanish dictionaries share identical keys and Spanish avoids the 'email' anglicism", () => {
  const enKeys = Object.keys(messages("en")).sort();
  const esEntries = Object.entries(messages("es"));
  const esKeys = esEntries.map(([key]) => key).sort();

  assert.deepEqual(esKeys, enKeys);

  const anglicisms = esEntries.filter(([, value]) => /\bemail\b/i.test(value));

  assert.deepEqual(anglicisms, []);
});
