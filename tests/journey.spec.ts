import { chromium, expect, test } from "@playwright/test";

test("all seven stops remain inside the same world through the end of the homepage", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const world = page.locator(".district-site");
  const route = page.getByRole("navigation", { name: "District stops" });
  const stops = ["Library", "Workshop", "Arena", "Market", "Immersion", "Campus", "Welcome"];
  await expect(route.getByRole("link")).toHaveText(stops.map((name, i) => "0" + (i + 1) + name));
  await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link"))
    .toHaveText(["Programmes", "Events & Stories", "For Colleges", "For Brands"]);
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
  await page.goto("/#district-library");
  const library = page.locator("#district-library");
  const title = library.getByRole("heading", { name: "Programme Library" });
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

test("all seven desktop station panels stay centered as the page scrolls", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#district-library");
  const route = page.getByRole("navigation", { name: "District stops" });
  for (const link of await route.getByRole("link").all()) {
    await link.click();
    const chapter = page.locator(new URL((await link.getAttribute("href"))!, page.url()).hash);
    await expect(chapter).toHaveAttribute("data-current", "true");
    const panel = chapter.locator(".district-panel");
    const origin = await page.evaluate(() => scrollY);

    for (const offset of [0, 180, 85]) {
      const position = await page.evaluate((y) => {
        scrollTo({ top: y, behavior: "instant" });
        return scrollY;
      }, origin + offset);
      if (offset !== 0) expect(position - origin).toBeGreaterThan(35);
      await expect.poll(() => panel.evaluate((element) => {
        const box = element.getBoundingClientRect();
        const header = document.querySelector(".world-header")!.getBoundingClientRect();
        const dock = document.querySelector(".district-dock")!.getBoundingClientRect();
        const center = (header.bottom + dock.top) / 2;
        return Math.abs(box.top + box.height / 2 - center);
      })).toBeLessThan(12);
    }
  }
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
    await expect(page.locator(".district-site")).toHaveAttribute("data-intro", "true");
    await expect(page.locator("body")).toHaveAttribute("data-camera-flights", "0");
    await page.getByRole("link", { name: "Join InteractUp", exact: true }).click();
    await expect(page).toHaveURL(/join\/$/);
    await expect(page.locator("body")).not.toHaveAttribute("data-camera-flights", "0");
  } finally {
    await browser.close();
  }
});

test("touch swipes travel forward and reverse through the world", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block" });
  try {
    const page = await context.newPage();
    await page.goto("/#district-library");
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

test("the home introduction leads into the first of seven stations and can be revisited", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const shell = page.locator(".district-site");
  const intro = page.locator(".district-introduction");
  const library = page.getByRole("heading", { name: "Programme Library" });
  await expect(intro.getByRole("heading", { level: 1, name: "InteractUp" })).toBeInViewport();
  await expect(intro.getByText("Experience your potential.", { exact: true })).toBeVisible();
  await expect(intro.getByRole("link", { name: "For Colleges" })).toHaveAttribute("href", "/colleges/");
  await expect(intro.getByRole("link", { name: "For Brands" })).toHaveAttribute("href", "/partners/");
  await expect(page.getByRole("navigation", { name: "District stops" }).locator("[aria-current]")).toHaveCount(0);
  await expect(page.locator(".district-chapter")).toHaveCount(7);
  await intro.getByRole("link", { name: "Explore the District" }).press("Enter");
  await expect(page).toHaveURL(/#district-library$/);
  await expect(library).toBeInViewport();
  await expect(library).toBeFocused();
  await expect(library).toHaveCSS("outline-style", "none");
  await expect(library).toHaveCSS("text-decoration-line", "underline");
  expect(await library.evaluate((heading) => {
    const workshop = document.getElementById("district-workshop-title")!;
    return getComputedStyle(heading).font === getComputedStyle(workshop).font;
  })).toBe(true);
  await expect(shell).not.toHaveAttribute("data-intro");
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect(shell).toHaveAttribute("data-intro", "true");
  await expect(intro.getByRole("heading", { level: 1 })).toBeInViewport();
});
