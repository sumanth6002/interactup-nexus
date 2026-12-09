import { expect, test } from "@playwright/test";

test("Delhi, market and workspace state changes animate actual content", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/immersion/");
  await page.getByRole("button", { name: "Qutub Minar", exact: true }).click();
  await expect(page.getByRole("button", { name: "Qutub Minar", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".delhi-route-detail h3")).toHaveText("Qutub Minar");
  await expect(page.locator(".route-segment[data-traced]")).toHaveCount(4);
  await expect(page.locator(".route-segment[data-traced]").last()).toHaveCSS("animation-name", "draw-story");

  await page.goto("/experiences/market/");
  await page.getByRole("button", { name: /Buy stock/ }).click();
  await expect(page.getByRole("img", { name: "Opening cash 360 credits, current cash 248 credits after 1 transaction." })).toBeVisible();
  await expect(page.locator(".cash-new")).toHaveCSS("animation-name", "draw-story");
  await expect(page.locator(".cash-chart")).toContainText("1 transaction");
  const gap = await page.locator(".cash-chart svg").evaluate((svg) => {
    const segment = svg.querySelector<SVGPathElement>(".cash-new")!;
    const end = segment.getPointAtLength(segment.getTotalLength());
    const dot = svg.querySelector<SVGCircleElement>(".cash-pin")!;
    return Math.hypot(end.x - dot.cx.baseVal.value, end.y - dot.cy.baseVal.value);
  });
  expect(gap).toBeLessThan(.1);
  await expect(page.locator(".market-ticket")).toContainText("Bought 8");

  await page.goto("/institutions/");
  await page.getByLabel("Duration (days)").selectOption("4");
  await expect(page.locator(".itinerary-flow li")).toHaveCount(4);
  await expect(page.locator(".itinerary-flow li").last()).toContainText("DAY 4");
  await expect(page.locator(".itinerary-flow li").last()).toHaveCSS("position", "relative");
  await page.getByRole("link", { name: "Published terms" }).click();
  await expect(page).toHaveURL(/\/immersion\/#programme-terms$/);
  await expect(page.getByRole("region", { name: "Published terms" })).toContainText("₹3,000");

  await page.goto("/experiences/speak/");
  await page.getByLabel("Speaking environment").selectOption("4");
  await expect(page.locator(".arena-stage")).toHaveAttribute("aria-label", "Large auditorium");
  await expect(page.locator(".arena-seating")).toHaveCSS("animation-name", "arena-focus");
});

test("reduced motion keeps the composition and interactive route usable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/immersion/");
  await page.getByRole("button", { name: "Janpath Market", exact: true }).click();
  await expect(page.locator(".delhi-route-detail h3")).toHaveText("Janpath Market");
  await expect(page.locator(".route-segment[data-traced]")).toHaveCSS("animation-name", "none");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});
