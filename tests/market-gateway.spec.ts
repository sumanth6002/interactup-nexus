import { expect, test } from "@playwright/test";

test("the homepage market is playable before scrolling on touch screens", async ({ browser, baseURL }) => {
  for (const viewport of [{ width: 360, height: 740 }, { width: 390, height: 844 }]) {
    const context = await browser.newContext({ baseURL, viewport, isMobile: true, hasTouch: true, serviceWorkers: "block" });
    try {
      const page = await context.newPage();
      await page.goto("/");
      const market = page.locator(".market-ticket-ui");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Run the market.");
      await expect(market.locator("[data-market-cash]")).toHaveText("248 cr");
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
      const sell = market.getByRole("button", { name: /^Sell at/ });
      const box = await sell.boundingBox();
      expect(box?.y).toBeGreaterThan(0);
      expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height);
      await market.getByRole("slider").fill("18");
      await expect(market.getByRole("status")).toContainText("5 notebooks likely to sell.");
      await sell.tap();
      await expect(market.getByRole("status")).toContainText("5 sold.");
      await expect(market.locator("[data-market-cash]")).toHaveText("338 cr");
      await expect(page.locator(".stall-inventory [data-stocked]")).toHaveCount(3);
      expect(await page.evaluate(() => scrollY)).toBe(0);

      for (const [buyer, price] of [["Office commuters", "27"], ["Design shoppers", "25"]]) {
        await market.getByRole("button", { name: "Next round" }).tap();
        await expect(market.getByRole("heading", { name: buyer })).toBeVisible();
        await market.getByRole("slider").fill(price);
        await sell.tap();
      }
      await expect(market.getByRole("heading", { name: "Cash out" })).toBeVisible();
      await expect(market.getByRole("status")).toContainText("saved to Growth Passport");
      await market.getByRole("button", { name: "Play again" }).tap();
      await expect(market.locator("[data-market-cash]")).toHaveText("248 cr");
      await page.goto("/passport/");
      await expect(page.getByText("Janpath Market Challenge", { exact: true })).toBeVisible();
    } finally {
      await context.close();
    }
  }
});

test("the market camera responds to pointer and scroll and stays still with reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const stage = page.locator(".market-stage");
  const stall = page.locator(".market-stall");
  await expect(stage).toHaveAttribute("data-artwork-active");
  const transform = () => stall.evaluate((node) => getComputedStyle(node).transform);
  const initial = await transform();
  expect(initial).toMatch(/^matrix3d/);
  const box = await stage.boundingBox();
  await page.mouse.move(box!.x + box!.width * .82, box!.y + box!.height * .38);
  await expect.poll(transform).not.toBe(initial);
  const backdrop = page.locator(".market-backdrop");
  const first = await backdrop.evaluate((node) => getComputedStyle(node).transform);
  await page.evaluate(() => scrollTo({ top: 195, behavior: "instant" }));
  await expect.poll(() => backdrop.evaluate((node) => getComputedStyle(node).transform)).not.toBe(first);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(stage).not.toHaveAttribute("data-artwork-active");
  expect(await stall.evaluate((node) => Number.parseFloat(getComputedStyle(node).transitionDuration))).toBeLessThan(.001);
  const still = await transform();
  await page.evaluate(() => scrollTo({ top: 260, behavior: "instant" }));
  expect(await transform()).toBe(still);
  await expect(page.getByRole("button", { name: "Sell at 22 cr" })).toBeEnabled();
});
