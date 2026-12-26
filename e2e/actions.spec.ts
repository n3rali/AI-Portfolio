import { expect, test, type Page } from "@playwright/test";

// Presses every action button in demo mode and checks it has a visible effect
// and shows no error. Runs in English so labels are stable.
test.use({ permissions: ["clipboard-read", "clipboard-write"] });

const ERROR = /Something went wrong|Could not generate|Check the resume fields/;

async function enterDemo(page: Page, baseURL: string) {
  await page.context().addCookies([{ name: "locale", value: "en", url: baseURL }]);
  await page.goto("/login");
  await page.getByRole("button", { name: /demo/i }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

test("demo actions all work", async ({ page, baseURL }) => {
  test.setTimeout(120_000);
  await enterDemo(page, baseURL!);

  // Projects: track toggle flips, sync is hidden in demo.
  await page.goto("/dashboard/projects");
  const toggle = page.getByRole("button", { name: /^(Track|Untrack)$/ }).first();
  const before = await toggle.innerText();
  await toggle.click();
  await expect(page.getByRole("button", { name: /^(Track|Untrack)$/ }).first()).not.toHaveText(before);
  await expect(page.getByRole("button", { name: /Sync now/ })).toHaveCount(0);

  // Insights: analyze finishes without an error.
  await page.goto("/dashboard/insights");
  await page.getByRole("button", { name: "Analyze" }).first().click();
  await expect(page.getByRole("button", { name: "Analyzing…" })).toHaveCount(0, { timeout: 30_000 });
  await expect(page.locator(".text-red-400")).toHaveCount(0);

  // Portfolio: generate, edit + save, copy markdown, toggle visibility.
  await page.goto("/portfolio");
  await page.getByRole("button", { name: "Generate portfolio" }).click();
  const card = page.locator("h3").first();
  await expect(card).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "Edit" }).first().click();
  const title = page.getByLabel("Title").first();
  await title.fill("E2E Project Title");
  await page.getByRole("button", { name: "Save" }).first().click();
  await expect(page.locator("h3").first()).toHaveText("E2E Project Title");
  await page.getByRole("button", { name: "Copy Markdown" }).first().click();
  await expect(page.getByRole("button", { name: "Copied" }).first()).toBeVisible();
  const vis = page.getByRole("button", { name: /^Make (public|private)$/ }).first();
  const visBefore = await vis.innerText();
  await vis.click();
  await expect(page.getByRole("button", { name: /^Make (public|private)$/ }).first()).not.toHaveText(visBefore);

  // Reports: generating adds a report.
  await page.goto("/dashboard/reports");
  await page.getByRole("button", { name: "Generate report" }).click();
  await expect(page.getByText(/No reports yet/)).toHaveCount(0, { timeout: 30_000 });
  await expect(page.locator(".text-red-400")).toHaveCount(0);

  // Resume: generate, save, adapt to a job description, copy text.
  await page.goto("/resume");
  await page.getByPlaceholder("e.g. Frontend Developer").fill("Frontend Developer");
  await page.getByRole("button", { name: "Generate resume" }).click();
  await page.waitForLoadState("load");
  await expect(page.locator(".harvard-resume").first()).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Save ✓")).toBeVisible();
  await page.getByPlaceholder("Paste a job description…").fill("React and TypeScript frontend role building dashboards");
  await page.getByRole("button", { name: "Adapt to job description" }).click();
  await page.waitForLoadState("load");
  await expect(page.getByText(ERROR)).toHaveCount(0);
  await page.getByRole("button", { name: "Copy text" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("Aruzhan");

  // Settings: save a profile change.
  await page.goto("/settings");
  await page.getByLabel("Headline").fill("E2E headline");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Changes saved")).toBeVisible();
  await page.goto("/u/demo");
  await expect(page.getByText("E2E headline")).toBeVisible();
});
