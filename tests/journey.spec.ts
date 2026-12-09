import { expect, test } from "@playwright/test";

test("all seven stops remain inside the same world through the end of the homepage", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const world = page.locator(".district-site");
  const route = page.getByRole("navigation", { name: "District stops" });
  const stops = ["Market", "Arena", "Immersion", "Campus", "Workshop", "Library", "Welcome"];
  for (const [i, stop] of stops.entries()) {
    await route.getByRole("link", { name: stop, exact: true }).click();
    await expect(world).toHaveAttribute("data-district-stop", String(i));
  }
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await expect(world).toHaveAttribute("data-district-stop", "6");
  await expect(page.getByRole("heading", { name: "Make your move." })).toBeInViewport();
  await expect(page.locator(".district-viewport canvas")).toBeVisible();
});

test("touch swipes travel forward and reverse through the world", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block" });
  try {
    const page = await context.newPage();
    await page.goto("/");
    const cdp = await context.newCDPSession(page);
    async function swipe(from: number, to: number) {
      const x = 10;
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y: from }] });
      for (let step = 1; step <= 12; step++) {
        const y = Math.round(from + (to - from) * step / 12);
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y }] });
        await new Promise((resolve) => setTimeout(resolve, 17));
      }
      await new Promise((resolve) => setTimeout(resolve, 120));
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    }
    await swipe(720, 218);
    await swipe(720, 218);
    await expect(page.locator(".district-site")).toHaveAttribute("data-district-stop", "1");
    await swipe(218, 720);
    await expect(page.locator(".district-site")).toHaveAttribute("data-district-stop", "0");
  } finally {
    await context.close();
  }
});
