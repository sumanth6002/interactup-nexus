import { chromium, expect, test } from "@playwright/test";

test("the starting scene shows unlabelled opening artwork before hydration", async ({ page }) => {
  let loadScripts!: () => void;
  const scripts = new Promise<void>((resolve) => { loadScripts = resolve; });
  await page.route("**/_next/static/chunks/*.js", async (route) => {
    await scripts;
    await route.continue();
  });
  try {
    await page.goto("/", { waitUntil: "commit" });
    const scene = page.locator(".district-scene");
    await expect(scene).toHaveAttribute("data-world", "loading");
    const plate = scene.locator(".district-opening-plate img");
    await expect(plate).toBeVisible();
    await expect.poll(() => plate.evaluate((image) => new URL((image as HTMLImageElement).currentSrc, location.href).pathname)).toBe("/media/district-opening-wide.webp");
    await expect.poll(() => plate.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await expect(scene.locator(".district-standby, .district-fallback").first()).toBeHidden();
    await expect(scene.locator(".overview-pin")).toHaveCount(0);
  } finally {
    loadScripts();
  }
});

test("homepage type and actions keep their layout while external fonts load", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  let release = () => {};
  let externalFonts: Promise<void>;
  await page.route("**/*.woff2", async (route) => {
    await externalFonts;
    await route.continue();
  });
  const intro = page.locator(".district-intro-copy");
  const positions = () => intro.evaluate((copy) => Array.from(copy.querySelectorAll(":scope > *, a, a svg"), (element) => {
    const rect = ({ x, y, width, height }: DOMRect) => [x, y, width, height];
    const contents = document.createRange();
    contents.selectNodeContents(element);
    return [rect(element.getBoundingClientRect()), ...Array.from(contents.getClientRects(), rect)];
  }));

  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    externalFonts = new Promise<void>((resolve) => { release = resolve; });
    try {
      await page.setViewportSize(viewport);
      await page.goto("/", { waitUntil: "domcontentloaded" });
      await expect(intro.getByRole("heading", { name: "InteractUp" })).toBeVisible();
      await expect.poll(() => intro.evaluate(() => Array.from(document.fonts)
        .filter((face) => face.family.includes("District First Paint") && face.status === "loaded")
        .map((face) => face.family))).toEqual(expect.arrayContaining([
        "District First Paint Display", "District First Paint Sans", "District First Paint Serif",
      ]));
      const before = await positions();
      release();
      await page.evaluate(() => document.fonts.ready);
      expect(await positions()).toEqual(before);
    } finally {
      release();
    }
  }
});

test("the microphone opens the full arena and the workbench changes a composition", async ({ baseURL }) => {
  test.setTimeout(100_000);
  const browser = await chromium.launch({
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  });
  try {
    const page = await browser.newPage({ baseURL, viewport: { width: 1440, height: 900 }, reducedMotion: "reduce", serviceWorkers: "block" });
    await page.goto("/#district-arena");
    const start = page.getByRole("button", { name: "On model: Open Speaking Arena" });
    await expect(page.locator(".district-scene")).toHaveAttribute("data-world", "ready", { timeout: 25_000 });
    const canvas = await page.locator(".district-scene canvas").elementHandle();
    await start.click();
    await expect(page).toHaveURL(/experiences\/speak\/$/);
    await expect(page.getByRole("button", { name: "Enable mic & start" })).toBeEnabled();
    expect(await canvas?.evaluate((element) => element === document.querySelector(".district-scene canvas"))).toBe(true);

    await page.goto("/experiences/admack/");
    await page.getByRole("button", { name: "On model: Try next composition" }).click();
    await expect(page.getByLabel("Composition", { exact: true })).toHaveValue("Signal");
  } finally {
    await browser.close();
  }
});

test("the mobile rooms plan a route, run a circle, preview a brief and save a programme", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block", reducedMotion: "reduce" });
  try {
    const page = await context.newPage();
    await page.goto("/#district-immersion");
    const route = page.getByRole("navigation", { name: "District stops" });
    const delhi = page.locator("#district-immersion");
    await delhi.getByRole("button", { name: "View next landmark" }).tap();
    await expect(delhi.getByRole("button", { name: "India Gate" })).toHaveAttribute("aria-pressed", "true");
    await delhi.getByRole("button", { name: "View next landmark" }).tap();
    await expect(delhi.getByRole("button", { name: "Connaught Place" })).toHaveAttribute("aria-pressed", "true");
    await delhi.getByRole("button", { name: "Show all landmarks" }).tap();
    await expect(delhi.getByRole("button", { name: "Connaught Place" })).toHaveAttribute("aria-pressed", "false");
    await delhi.getByLabel("Students").fill("40");
    await delhi.getByLabel("Days").selectOption("3");
    await expect(delhi.getByText("₹3,60,000")).toBeVisible();
    await expect(delhi.getByRole("link", { name: "Build a cohort itinerary" })).toHaveAttribute("href", "/institutions/?cohort=40&days=3");

    await route.getByRole("link", { name: "Campus" }).tap();
    const campus = page.locator("#district-campus");
    await campus.getByRole("button", { name: "Pass to the next seat" }).tap();
    await campus.getByRole("button", { name: "Pass to the next seat" }).tap();
    await campus.getByRole("button", { name: "Finish and save circle" }).tap();
    await expect(campus.getByText("Three turns saved to Growth Passport.")).toBeVisible();

    await route.getByRole("link", { name: "Workshop" }).tap();
    const workshop = page.locator("#district-workshop");
    await workshop.getByRole("button", { name: "Swap campaign brief" }).tap();
    await expect(workshop.getByText("Local maker", { exact: true })).toBeVisible();
    await workshop.getByRole("button", { name: "Save concept to Growth Passport" }).tap();
    await expect(workshop.getByRole("button", { name: "Concept saved" })).toBeDisabled();

    await route.getByRole("link", { name: "Library" }).tap();
    const library = page.locator("#district-library");
    await library.getByRole("button", { name: "Browse next programme" }).tap();
    const programme = await library.locator(".room-content-change .room-prompt").innerText();
    await library.getByRole("button", { name: "Save programme" }).tap();
    await expect(library.getByRole("button", { name: "Programme saved" })).toHaveAttribute("aria-pressed", "true");

    await route.getByRole("link", { name: "Welcome" }).tap();
    const welcome = page.locator("#district-welcome");
    await welcome.getByRole("button", { name: "Institutions" }).tap();
    await expect(welcome.getByRole("link", { name: "Explore college partnerships" })).toHaveAttribute("href", "/colleges/");
    await welcome.getByRole("link", { name: "Open Growth Passport" }).tap();
    await expect(page.getByText("Campus Commons circle", { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: programme, exact: true })).toBeVisible();
  } finally {
    await context.close();
  }
});
