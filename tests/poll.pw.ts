import { randomUUID } from "node:crypto";
import { expect, type Page, test } from "@playwright/test";
import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const auth = getAuth(initializeApp({ projectId: "demo-aivote" }));

async function signIn(page: Page, emailVerified = true) {
  const email = `${randomUUID()}@example.test`;
  const password = "Local-test-123";
  await auth.createUser({ email, password, emailVerified });
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
}

test("unverified accounts stay out of the dashboard with reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en/dashboard/new");
  await signIn(page, false);
  const verification = page.getByRole("region", { name: "Check your inbox" });
  await expect(verification).toBeVisible();
  await expect(verification).toHaveCSS("animation-name", "fade");
  await page.goto("/en/dashboard");
  await expect(page).toHaveURL(/\/en\/login\?/);
});

test("a guest can follow a draft, sign in with a choice, vote once and see final results", async ({
  page: owner,
  browser,
}) => {
  await owner.goto("/en/dashboard/new");
  await signIn(owner);
  await owner.getByLabel("Question").fill("Which day?");
  await owner.getByLabel("Option 1").fill("Monday");
  await owner.getByLabel("Option 2").fill("Tuesday");
  await owner.getByRole("button", { name: "Save as draft" }).click();
  const publish = owner.getByRole("button", { name: "Publish poll" });
  await expect(publish).toBeVisible();

  const context = await browser.newContext({
    viewport: { width: 390, height: 700 },
    reducedMotion: "reduce",
    hasTouch: true,
  });

  try {
    const voter = await context.newPage();
    const ballot = owner.getByRole("link", { name: /\/p\// });
    await voter.goto(
      await ballot.evaluate((link: HTMLAnchorElement) => link.href),
    );
    await expect(voter.getByText("This poll isn't open yet.")).toBeVisible();
    await publish.click();
    await expect(voter.getByText("Show current results")).toBeVisible();
    await voter.keyboard.press("b");
    const choice = voter.getByRole("radio", { name: "Tuesday" });
    await expect(choice).toBeFocused();
    await voter.getByRole("button", { name: "Sign in to submit" }).click();
    await signIn(voter);
    await expect(choice).toBeChecked();
    const stale = await context.newPage();
    await stale.goto(voter.url());
    await stale.getByText("Monday", { exact: true }).click();
    await expect(stale.getByRole("radio", { name: "Monday" })).toBeChecked();
    await voter.getByRole("button", { name: "Submit vote" }).click();
    await expect(voter.getByText("Your vote is in.")).toBeVisible();
    await expect(
      owner.getByRole("listitem").filter({ hasText: "Tuesday" }),
    ).toContainText("100%");
    await stale.getByRole("button", { name: "Submit vote" }).click();
    await expect(stale.getByText("You picked “Tuesday”.")).toBeVisible();
    await expect(stale.getByRole("radio")).toHaveCount(0);
    await voter.reload();
    await expect(
      voter.getByText("You've already voted in this poll."),
    ).toBeVisible();
    await expect(voter.getByRole("radio")).toHaveCount(0);

    const close = owner.getByRole("button", {
      name: "Close poll",
      exact: true,
    });

    await close.click();
    const cancel = owner.getByRole("button", { name: "Cancel" });
    await expect(cancel).toBeFocused();
    await cancel.press("Enter");
    await expect(close).toBeFocused();
    await close.press("Enter");
    await owner.getByRole("button", { name: "Yes, close poll" }).click();
    await expect(voter.getByText("Closed", { exact: true })).toBeVisible();
    await expect(
      voter.getByRole("listitem").filter({ hasText: "Tuesday" }),
    ).toContainText("100%");
  } finally {
    await context.close();
  }
});
