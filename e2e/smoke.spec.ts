import { expect, test } from "@playwright/test";

// With Supabase env present the app is gated by real auth (see e2e/auth.spec.ts);
// protected app pages are covered through the signed-in path only when demo mode runs.
const supabaseConfigured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);

test("landing renders and navigates", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Your Work Deserves to Be Seen",
  );
  await expect(page.locator("#features")).toBeVisible();
  await expect(page.locator("#pricing")).toBeVisible();
});

test("language switch changes interface", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.locator("select").first().selectOption("en");
  await expect(page.locator("h1")).toContainText("Your Work Deserves to Be Seen");
  await page.locator("select").first().selectOption("ru");
  await expect(page.getByText("Начать").first()).toBeVisible();
});

test("login renders", async ({ page }) => {
  await page.goto("/login");
  await expect(page.locator("h1")).toBeVisible();
});

test("public profile route responds", async ({ page }) => {
  await page.goto("/u/demo");
  await expect(page.locator("h1")).toBeVisible();
});

test.describe("demo mode (no Supabase env)", () => {
  test.skip(supabaseConfigured, "Supabase configured — demo app routes are behind auth");

  test("demo login reaches dashboard and app pages render", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("link", { name: /демо|demo/i }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.getByText(/демо деректер|demo data/i)).toBeVisible();

    for (const path of [
      "/dashboard/projects",
      "/dashboard/activity",
      "/dashboard/insights",
      "/dashboard/reports",
      "/portfolio",
      "/resume",
      "/settings",
    ]) {
      await page.goto(path);
      await expect(page.locator("h1").first(), path).toBeVisible();
    }
  });

  test.skip(supabaseConfigured, "Supabase configured — demo app routes are behind auth");

  test("public profile visibility toggle works", async ({ page }) => {
    await page.goto("/u/demo");
    await expect(page.locator("h1")).toContainText("Aruzhan Dem");

    await page.goto("/settings");
    await page.getByRole("switch", { name: "publicVisible" }).click();
    await page.getByRole("button", { name: "Сақтау" }).click();
    await page.waitForTimeout(500);

    await page.goto("/u/demo");
    await expect(page.locator("h1")).toContainText("қолжетімсіз");

    // restore visibility so the demo stays usable
    await page.goto("/settings");
    await page.getByRole("switch", { name: "publicVisible" }).click();
    await page.getByRole("button", { name: "Сақтау" }).click();
    await page.waitForTimeout(500);
  });
});
