import { expect, test } from "@playwright/test";

test("library search, category filter and empty state", async ({ page }) => {
  await page.goto("/errors");
  await expect(page.getByText("30 errors")).toBeVisible();

  await page.getByLabel("Search the error library").fill("anr");
  await page.getByLabel("Search the error library").press("Enter");
  await expect(page).toHaveURL(/q=anr/);
  await expect(page.getByRole("link", { name: /ANR \(Application Not Responding\)/ })).toBeVisible();

  await page.goto("/errors?category=device-adb");
  await expect(page.getByRole("link", { name: /ADB device not detected/ })).toBeVisible();

  await page.goto("/errors?q=zzzznomatch");
  await expect(page.getByText("No errors match your search")).toBeVisible();
});

test("error detail page has content, metadata and structured data", async ({ page }) => {
  await page.goto("/errors/duplicate-class");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Duplicate class found in modules");
  await expect(page.getByRole("heading", { name: "How to fix it" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Diagnose my exact error" })).toHaveAttribute("href", "/diagnose");
  await expect(page).toHaveTitle(/Duplicate class found in modules/);

  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.some((t) => JSON.parse(t)["@type"] === "TechArticle")).toBe(true);
});

test("unknown error slug shows a friendly 404", async ({ page }) => {
  const res = await page.goto("/errors/does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.getByText("We could not find that error")).toBeVisible();
});
