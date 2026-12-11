import { expect, test } from "@playwright/test";

test("guest can diagnose an example error and sees an exact match", async ({ page }) => {
  await page.goto("/diagnose");
  await expect(page.getByRole("button", { name: "Diagnose Error" })).toBeDisabled();
  await page.getByRole("button", { name: "Duplicate class" }).click();
  await page.getByRole("button", { name: "Diagnose Error" }).click();

  await expect(page).toHaveURL(/\/diagnose\/local$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Duplicate class found in modules");
  await expect(page.getByRole("meter")).toHaveAttribute("aria-valuenow", /^(9\d|100)$/);
  await expect(page.getByRole("button", { name: /Copy to clipboard/ }).first()).toBeVisible();
  // Guests cannot save or send feedback, and the page explains why.
  await expect(page.getByRole("button", { name: "Save fix" })).toBeDisabled();
  await expect(page.getByText("Guest results are not stored").first()).toBeVisible();
});

test("clear button and character count work", async ({ page }) => {
  await page.goto("/diagnose");
  const box = page.getByLabel(/Error, Gradle output/);
  await box.fill("hello world");
  await expect(page.getByText("11 / 100,000")).toBeVisible();
  await page.getByRole("button", { name: "Clear" }).click();
  await expect(box).toHaveValue("");
});

test("unknown errors get the safe fallback, not a made-up answer", async ({ page }) => {
  await page.goto("/diagnose");
  await page.getByLabel(/Error, Gradle output/).fill("zzqq totally unknown glitch happened");
  await page.getByRole("button", { name: "Diagnose Error" }).click();
  await expect(page).toHaveURL(/\/diagnose\/local$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("We couldn't identify this error yet");
});
