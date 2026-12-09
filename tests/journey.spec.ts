import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

async function dashOffset(page: Page) {
  return Number(await page.locator(".journey-ink").getAttribute("stroke-dashoffset"));
}

test("one line draws forward, reverses, and reaches the closing section", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 980 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const journey = page.locator(".scroll-journey");
  await expect(journey).toBeVisible();
  const before = await dashOffset(page);
  await page.getByRole("link", { name: "Scroll to explore" }).click();
  await expect(page).toHaveURL(/#impact$/);
  await expect.poll(async () => page.locator("#impact").evaluate((el) => el.getBoundingClientRect().top)).toBeLessThan(110);
  await expect.poll(() => dashOffset(page)).toBeLessThan(before - 1000);
  await expect.poll(() => journey.locator(".journey-head").evaluate((node) => {
    const bounds = node.getBoundingClientRect();
    return Math.abs(bounds.top + bounds.height / 2 - innerHeight * .69);
  }), { timeout: 12_000 }).toBeLessThan(4);

  const afterImpact = await dashOffset(page);
  await page.mouse.wheel(0, -450);
  await expect.poll(() => dashOffset(page)).toBeGreaterThan(afterImpact + 180);

  const end = await journey.evaluate((svg) => {
    const path = svg.querySelector<SVGPathElement>("defs path")!;
    const last = path.getPointAtLength(path.getTotalLength());
    const endY = svg.getBoundingClientRect().top + last.y;
    const footerTop = document.querySelector(".site-footer")!.getBoundingClientRect().top;
    return endY - footerTop;
  });
  expect(end).toBeGreaterThan(0);
  expect(end).toBeLessThan(64);
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await expect.poll(() => dashOffset(page)).toBe(0);
});

test("mobile line survives resize and redraws even with CSS animation disabled", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const journey = page.locator(".scroll-journey");
  await expect(journey).toBeVisible();
  await page.addStyleTag({ content: ".home-journey * { animation: none !important; transition: none !important; }" });
  await page.locator("#intro").evaluate(node => node.scrollIntoView({ block: "start", behavior: "instant" }));
  const before = await dashOffset(page);
  await page.mouse.wheel(0, 1100);
  await expect.poll(() => dashOffset(page)).toBeLessThan(before - 500);
  const originalHeight = await journey.getAttribute("height");
  await page.getByText("Browse the full programme index").click();
  await expect.poll(() => journey.getAttribute("height")).not.toBe(originalHeight);
  await page.setViewportSize({ width: 360, height: 800 });
  await expect(journey).toHaveAttribute("viewBox", /^0 0 360 /);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test("the same route is a static artwork with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const journey = page.locator(".scroll-journey");
  await expect(journey).toHaveAttribute("data-static", "true");
  await expect(journey.locator(".journey-head")).toBeHidden();
  expect(await dashOffset(page)).toBe(0);
  await page.mouse.wheel(0, 900);
  expect(await dashOffset(page)).toBe(0);
});

test("touch swipes draw the ribbon and stage the Delhi reveal at phone widths", async ({ browser, baseURL }) => {
  test.setTimeout(75_000);
  for (const width of [360, 390]) {
    const height = 844;
    const context = await browser.newContext({
      baseURL, viewport: { width, height }, isMobile: true, hasTouch: true,
      reducedMotion: "no-preference", serviceWorkers: "block",
    });
    try {
      const page = await context.newPage();
      const cdp = await context.newCDPSession(page);
      async function swipe(distance: number) {
        const x = Math.round(width * .54);
        const start = Math.round(height * (distance > 0 ? .89 : .25));
        await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y: start }] });
        for (let step = 1; step <= 16; step++) {
          const y = Math.round(start - distance * step / 16);
          await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y }] });
          await new Promise((resolve) => setTimeout(resolve, 16));
        }
        // Pause at release so the gesture does not fling past the staged artwork.
        await new Promise((resolve) => setTimeout(resolve, 115));
        await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      }
      await page.goto("/");
      await expect(page.locator(".scroll-journey")).toBeVisible();
      await page.locator("#intro").evaluate(node => node.scrollIntoView({ block: "start", behavior: "instant" }));
      const before = await dashOffset(page);
      await swipe(610);
      await expect.poll(() => dashOffset(page)).toBeLessThan(before - 240);
      const after = await dashOffset(page);
      await swipe(-320);
      await expect.poll(() => dashOffset(page)).toBeGreaterThan(after + 100);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

      await page.goto("/immersion/");
      await page.evaluate(() => document.fonts.ready);
      const figure = page.locator(".delhi-photo");
      await figure.evaluate((node) => {
        const { top, height } = node.getBoundingClientRect();
        const range = innerHeight * .75 + Math.min(height, innerHeight) * .27;
        window.scrollTo({ top: scrollY + top - innerHeight * .97 + range * .13, behavior: "instant" });
      });
      await expect(figure).toHaveAttribute("data-artwork-active");
      await swipe(200);
      const gate = figure.locator(".delhi-landmark--gate");
      const colonnade = figure.locator(".delhi-landmark--colonnade");
      await expect.poll(() => gate.evaluate((node) => Number(getComputedStyle(node).opacity))).toBeGreaterThan(.5);
      await expect.poll(() => colonnade.evaluate((node) => Number(getComputedStyle(node).opacity))).toBeLessThan(.2);
      await swipe(380);
      await expect(colonnade).toHaveCSS("opacity", "1");
      await page.emulateMedia({ reducedMotion: "reduce" });
      await expect(figure.locator(".delhi-planes")).toBeHidden();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    } finally {
      await context.close();
    }
  }
});
