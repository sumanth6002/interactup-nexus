import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("college and brand journeys are usable on mobile without contacting the organisation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator(".district-intro").getByRole("link", { name: "For Colleges" }).click();
  await expect(page).toHaveURL(/\/colleges\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
  await page.getByRole("link", { name: "Explore the chapter journey" }).click();
  const journey = page.getByRole("group", { name: "Illustrative chapter launch journey" });
  await journey.getByRole("button", { name: "Launch" }).click();
  await expect(journey.getByRole("button", { name: "Launch" })).toHaveAttribute("aria-pressed", "true");
  await expect(journey).toContainText("first activity");
  await expect(page.getByRole("link", { name: "Open Delhi Immersion Planner" })).toHaveAttribute("href", "/institutions/");
  await expect(page.getByRole("link", { name: "Student organisers" })).toHaveAttribute("href", "/community/chapter/");

  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "For Brands" }).click();
  await expect(page).toHaveURL(/\/partners\/$/);
  await page.getByRole("radio", { name: /Campus engagement/ }).check();
  await page.getByRole("textbox", { name: "Your project brief" }).fill("Campus outreach in Delhi");
  const handoff = await page.getByRole("link", { name: "Continue to WhatsApp" }).getAttribute("href");
  const destination = new URL(handoff!);
  expect(destination.origin).toBe("https://wa.me");
  expect(destination.pathname).toBe("/918383848516");
  expect(destination.searchParams.get("text")).toContain("campus engagement");
  expect(destination.searchParams.get("text")).toContain("Campus outreach in Delhi");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("stories cite their sources and their original media links load no player on entry", async ({ page }) => {
  const external: string[] = [];
  page.on("request", (request) => {
    if (/instagram\.com|linkedin\.com/.test(new URL(request.url()).hostname)) external.push(request.url());
  });
  await page.goto("/stories/");
  await page.getByRole("link", { name: "Read the story" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Inside the BRICS Diplomatic Championship");
  await expect(page.getByText("reported finishing second")).toBeVisible();
  await expect(page.getByRole("link", { name: "Open the finals reel on Instagram" })).toHaveAttribute("href", /instagram\.com.*DgfC5huvNvr/);
  expect(external).toEqual([]);
  await page.getByRole("button", { name: "Answer questions" }).click();
  await expect(page.getByRole("group", { name: "How the diplomacy simulation works" })).toContainText("cross-questioning");
});

test("new editorial routes pass automated accessibility checks at phone width", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const route of ["/colleges/", "/partners/", "/stories/", "/stories/brics-diplomatic-championship/", "/opportunities/", "/immersion/", "/about/", "/live-projects/"]) {
    await page.goto(route);
    const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(result.violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)]), route).toEqual([]);
  }
});
