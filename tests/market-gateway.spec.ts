import { chromium, expect, test } from "@playwright/test";

test("the homepage market fits and completes a three-round run on touch screens", async ({ browser, baseURL }) => {
  for (const viewport of [{ width: 360, height: 740 }, { width: 390, height: 844 }]) {
    const context = await browser.newContext({ baseURL, viewport, isMobile: true, hasTouch: true, serviceWorkers: "block" });
    try {
      const page = await context.newPage();
      await page.goto("/#district-market");
      const segment = await page.request.get("/experiences/market/__next.experiences.market.__PAGE__.txt");
      expect(segment.ok()).toBe(true);
      const market = page.locator(".market-ticket-ui");
      await expect(page.getByRole("heading", { name: "Run the market." })).toBeInViewport();
      await expect(market.locator("[data-market-cash]")).toHaveText("360 cr");
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
      const sell = market.getByRole("button", { name: /^Open stall/ });
      const box = await sell.boundingBox();
      const dock = await page.locator(".district-dock").boundingBox();
      expect(box?.y).toBeGreaterThan(0);
      expect(box!.y + box!.height).toBeLessThan(dock!.y);
      const stationScroll = await page.evaluate(() => scrollY);
      const response = market.locator(".market-live");
      await market.getByRole("slider").fill("65");
      await expect(response).toContainText("Shoppers walk past");
      await market.getByRole("button", { name: /Street sign/ }).tap();
      await expect(sell).toContainText("124 cr setup");
      await market.getByRole("slider").fill("23");
      await expect(response).toContainText("Shoppers gather at your counter");
      await sell.tap();
      await expect(response).toContainText("8 of 8 sold.");
      await expect(response).toContainText("6 left without buying.");
      await expect(market.locator("[data-market-cash]")).toHaveText("420 cr");
      expect(await page.evaluate(() => scrollY)).toBe(stationScroll);

      for (const [buyer, stock, price] of [["Commuters", "Chai", "38"], ["Design shoppers", "Printed totes", "50"]]) {
        await market.getByRole("button", { name: "Next round" }).tap();
        await expect(market.getByRole("heading", { name: buyer })).toBeVisible();
        await market.getByRole("button", { name: stock }).tap();
        await market.getByRole("slider").fill(price);
        await sell.tap();
      }
      await market.getByRole("button", { name: "Close the market" }).tap();
      await expect(market.getByRole("heading", { name: "Cash out" })).toBeVisible();
      await expect(market.getByRole("status")).toContainText("Run saved to Growth Passport.");
      await expect(market.locator("[data-market-cash]")).toHaveText("748 cr");
      await market.getByRole("button", { name: "Play again" }).tap();
      await expect(market.locator("[data-market-cash]")).toHaveText("360 cr");
      await page.goto("/passport/");
      await expect(page.getByText("Janpath Market Challenge", { exact: true })).toBeVisible();
    } finally {
      await context.close();
    }
  }
});

test("the WebGL district redraws on mobile scroll and stays mounted entering a room", async ({ baseURL }) => {
  const browser = await chromium.launch({
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  });
  try {
    const page = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block" });
    await page.addInitScript(() => {
      const original = WebGL2RenderingContext.prototype.clear;
      WebGL2RenderingContext.prototype.clear = function (mask) {
        const root = document.documentElement;
        root.dataset.webglFrames = String(Number(root.dataset.webglFrames ?? "0") + 1);
        return original.call(this, mask);
      };
    });
    await page.goto("/");
    const district = page.locator(".district-site");
    await expect(district.locator(".district-scene")).toHaveAttribute("data-world", "ready", { timeout: 25_000 });
    await expect(district.locator("canvas")).toBeVisible();
    const canvas = await district.locator("canvas").elementHandle();
    const frames = async () => Number(await page.locator("html").getAttribute("data-webgl-frames"));
    const openingFrames = await frames();

    await page.locator("#district-arena").evaluate((section) => section.scrollIntoView({ behavior: "instant" }));
    await expect(district).toHaveAttribute("data-room-key", "arena");
    await expect.poll(frames).toBeGreaterThan(openingFrames + 2);
    const dock = page.getByRole("navigation", { name: "District stops" });
    await expect(dock.getByRole("link", { name: "Arena" })).toHaveAttribute("aria-current", "location");
    await page.getByRole("button", { name: "District map" }).tap();
    await expect(page.getByRole("heading", { name: "Pick a stop." })).toBeVisible();
    await dock.getByRole("link", { name: "Immersion" }).tap();
    await expect(district).toHaveAttribute("data-room-key", "immersion");
    await expect(page.getByRole("link", { name: "Build a cohort itinerary" })).toBeInViewport();
    await dock.getByRole("link", { name: "Campus" }).tap();
    await expect(district).toHaveAttribute("data-room-key", "campus");
    await page.getByRole("link", { name: "Host a discussion", exact: true }).tap();
    await expect(page).toHaveURL(/community\/table\/$/);
    await expect(district).toHaveAttribute("data-room", "Campus Commons");
    expect(await canvas?.evaluate((node) => node === document.querySelector(".district-scene canvas"))).toBe(true);
    const beforePanelScroll = await frames();
    await page.locator("#main").evaluate((node) => node.scrollTo({ top: 285, behavior: "instant" }));
    await expect.poll(frames).toBeGreaterThan(beforePanelScroll + 2);
  } finally {
    await browser.close();
  }
});

test("district navigation stays usable with reduced motion and without WebGL", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: unknown[]) {
      return typeof args[0] === "string" && args[0].includes("webgl") ? null : Reflect.apply(getContext, this, args);
    } as typeof HTMLCanvasElement.prototype.getContext;
  });
  await page.goto("/#district-immersion");
  const scene = page.locator(".district-scene");
  await expect(scene).toHaveAttribute("data-world", "fallback");
  await expect(page.locator(".district-site")).toHaveAttribute("data-room-key", "immersion");
  await expect(page.getByRole("link", { name: "Build a cohort itinerary" })).toBeInViewport();
  const market = page.getByRole("navigation", { name: "District stops" }).getByRole("link", { name: "Market" });
  await market.focus();
  await market.press("Enter");
  await expect(page.getByRole("heading", { name: "Run the market." })).toBeFocused();
  await page.getByRole("button", { name: /^Open stall/ }).click();
  await expect(page.locator(".market-ticket-ui").getByRole("status")).toContainText("6 of 8 sold.");
});
