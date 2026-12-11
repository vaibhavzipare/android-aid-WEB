import { expect, test } from "@playwright/test";

test("landing page shows the hero, CTAs and FAQ", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Paste your Android error");
  await expect(page.getByRole("link", { name: "Diagnose My Error" }).first()).toHaveAttribute("href", "/diagnose");
  await expect(page.getByRole("link", { name: "Browse Common Errors" })).toHaveAttribute("href", "/errors");
  await expect(page.getByRole("heading", { name: "How it works" })).toBeVisible();
  await page.getByText("What happens to my logs?").click();
  await expect(page.getByText("Logs are sanitized before analysis")).toBeVisible();
});
