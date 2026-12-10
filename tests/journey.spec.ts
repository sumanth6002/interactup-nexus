import { chromium, expect, test } from "@playwright/test";

test("all seven stops remain inside the same world through the end of the homepage", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const world = page.locator(".district-site");
  const route = page.getByRole("navigation", { name: "District stops" });
  const stops = ["Library", "Workshop", "Arena", "Market", "Immersion", "Campus", "Welcome"];
  await expect(route.getByRole("link")).toHaveText(stops.map((name, i) => "0" + (i + 1) + name));
  await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link"))
    .toHaveText(["Programmes", "Experience Lab", "Delhi Immersion", "Community"]);
  for (const [i, stop] of stops.entries()) {
    await route.getByRole("link", { name: stop, exact: true }).click();
    await expect(world).toHaveAttribute("data-district-stop", String(i));
  }
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await expect(world).toHaveAttribute("data-district-stop", "6");
  await expect(page.getByRole("heading", { name: "Make your move." })).toBeInViewport();
  await expect(page.locator(".district-viewport canvas")).toBeVisible();
});

test("the station title holds its position while the camera is parked", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const library = page.locator("#district-library");
  const title = library.getByRole("heading", { level: 1 });
  await expect(library).toHaveAttribute("data-docked", "");
  const top = (await title.boundingBox())!.y;
  const origin = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, 330);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(origin + 45);
  await expect(library).toHaveAttribute("data-docked", "");
  expect(Math.abs((await title.boundingBox())!.y - top)).toBeLessThan(3);
  const visibleTitles = await page.locator(".district-heading").evaluateAll((headings) =>
    headings.filter((heading) => Number(getComputedStyle(heading).opacity) > .02).length);
  expect(visibleTitles).toBe(1);
});

test("dock selection and back restore immediately while a top link can fly", async ({ baseURL }) => {
  const browser = await chromium.launch({
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  });
  try {
    const page = await browser.newPage({ baseURL, viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });
    await page.goto("/");
    const scene = page.locator(".district-scene");
    await expect(scene).toHaveAttribute("data-world", "ready", { timeout: 25_000 });
    await scene.evaluate((element) => {
      document.body.dataset.cameraFlights = "0";
      const monitor = new MutationObserver((changes) => {
        if (changes.some((change) => change.oldValue === null)) {
          document.body.dataset.cameraFlights = String(Number(document.body.dataset.cameraFlights) + 1);
        }
      });
      monitor.observe(element, { attributes: true, attributeFilter: ["data-travelling"], attributeOldValue: true });
    });
    await page.getByRole("navigation", { name: "District stops" }).getByRole("link", { name: "Immersion", exact: true }).click();
    await expect(scene.getByRole("button", { name: "On model: View next landmark" })).toBeVisible();
    await expect(page.locator("body")).toHaveAttribute("data-camera-flights", "0");
    await page.goBack();
    await expect(scene.getByRole("button", { name: "On model: Browse next programme" })).toBeVisible();
    await expect(page.locator("body")).toHaveAttribute("data-camera-flights", "0");
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Community" }).click();
    await expect(page).toHaveURL(/community\/$/);
    await expect(page.locator("body")).not.toHaveAttribute("data-camera-flights", "0");
  } finally {
    await browser.close();
  }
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
