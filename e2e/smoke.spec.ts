import { expect, test } from "@playwright/test";

const supabaseConfigured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);

// Demo mode is explicit when Supabase env is present and implicit otherwise, so
// these checks run in both configurations. Real-auth redirects live in auth.spec.ts.
async function enterDemo(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await page.getByRole("button", { name: /демо|demo/i }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

test("landing renders and navigates", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Коммиттеріңізді портфолио мен түйіндемеге айналдырыңыз",
  );
  await expect(page.locator("#features")).toBeVisible();
  await expect(page.locator("#how-it-works")).toBeVisible();
});

test("language switch changes interface", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.locator("select").first().selectOption("en");
  await expect(page.locator("h1")).toContainText("Turn your commits into a portfolio");
  await page.locator("select").first().selectOption("ru");
  await expect(page.locator("h1")).toContainText("Превратите коммиты в портфолио");
});

test("login renders", async ({ page }) => {
  await page.goto("/login");
  await expect(page.locator("h1")).toBeVisible();
});

test("public profile route responds", async ({ page }) => {
  await page.goto("/u/demo");
  await expect(page.locator("h1")).toBeVisible();
});

test.describe("demo mode", () => {
  test("demo login reaches dashboard and app pages render", async ({ page }) => {
    await enterDemo(page);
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

  test("public profile visibility toggle works", async ({ page }) => {
    await enterDemo(page);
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

test.describe("explicit demo exit", () => {
  test.skip(!supabaseConfigured, "exit button only appears with Supabase env");

  test("clearing the demo cookie returns an anonymous visitor to login", async ({
    page,
  }) => {
    await enterDemo(page);
    await expect(page.getByText(/демо деректер|demo data/i)).toBeVisible();
    await page
      .getByRole("button", {
        name: /демо режимнен шығу|exit demo mode|выйти из демо-режима/i,
      })
      .click();
    await expect(page).toHaveURL(/\/login$/);
  });
});

test.describe("Harvard resume template", () => {
  test("renders the template and print route from the demo dataset", async ({
    page,
  }) => {
    await enterDemo(page);
    await page.goto("/resume");
    const sheet = page.locator(".harvard-resume").first();
    await expect(sheet).toBeVisible();
    await expect(sheet.locator("h1")).toContainText("Aruzhan Demo");
    await expect(sheet).toContainText("taskflow");

    await page.goto("/resume/print");
    await expect(page.locator(".harvard-resume h1")).toContainText(
      "Aruzhan Demo",
    );
  });
});
