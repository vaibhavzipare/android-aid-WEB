import { expect, test } from "@playwright/test";

test("dashboard redirects guests to login and keeps the destination", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/auth\/login\?next=%2Fdashboard/);
  await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();
});

test("login offers GitHub as the only sign-in method", async ({ page }) => {
  await page.goto("/auth/login");
  await expect(page.getByRole("button", { name: "Continue with GitHub" })).toBeVisible();
  await expect(page.getByLabel("Password")).toHaveCount(0);
});

test("register route redirects to login and drops unsafe redirect targets", async ({ page }) => {
  await page.goto("/auth/register?next=//evil.com");
  await expect(page).toHaveURL(/\/auth\/login$/);
});

test("sitemap and robots are served", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/errors/duplicate-class");
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /dashboard");
  expect(robots).toContain("Sitemap:");
});

test("guest API calls are rejected where login is required", async ({ request }) => {
  expect((await request.get("/api/diagnoses")).status()).toBe(401);
  expect((await request.post("/api/feedback", { data: { diagnosis_id: "00000000-0000-4000-8000-000000000000", worked: true } })).status()).toBe(401);
});
