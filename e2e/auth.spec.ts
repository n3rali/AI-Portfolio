import { expect, test } from "@playwright/test";

// These checks only apply when Supabase env is configured (see .env.local).
const supabaseConfigured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);

test.describe("Supabase auth boundary", () => {
  test.skip(!supabaseConfigured, "Supabase not configured");

  test("protected routes redirect unauthenticated users to /login", async ({ page }) => {
    for (const path of ["/dashboard", "/portfolio", "/resume", "/settings"]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/login\?next=/);
    }
  });

  test("login page offers GitHub sign-in", async ({ page }) => {
    await page.goto("/login");
    await expect(
      page.getByRole("button", { name: /GitHub арқылы|Continue with GitHub|Продолжить с GitHub/i }),
    ).toBeVisible();
  });
});
