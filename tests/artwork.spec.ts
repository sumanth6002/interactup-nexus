import { expect, test } from "@playwright/test";

test("documentary artwork and footer ribbon have separate space at each width", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const art = page.locator(".doc-art");
  const footer = page.locator(".foot-campaign");
  await expect(art).toHaveCSS("user-select", "none");
  await page.evaluate(() => document.fonts.ready);

  await art.scrollIntoViewIfNeeded();
  await expect.poll(() => art.locator(".reel-illustration img").first().evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);

  for (const width of [360, 390, 768, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const boxes = await art.evaluate((element) => {
      const picture = element.querySelector(".reel-illustration")!.getBoundingClientRect();
      const signal = element.querySelector(".reel-ribbon")!.getBoundingClientRect();
      const title = element.querySelector(".reel-title")!.getBoundingClientRect();
      return { lineBegin: signal.top, imageEnd: picture.bottom, typeEnd: title.right, imageBegin: picture.left };
    });
    expect(boxes.imageEnd, String(width)).toBeLessThan(boxes.lineBegin);
    expect(boxes.typeEnd, String(width)).toBeLessThan(boxes.imageBegin);
    const closing = await footer.evaluate((element) => {
      const title = element.querySelector("h2")!.getBoundingClientRect();
      const wave = element.querySelector(".foot-signal")!.getBoundingClientRect();
      return { titleEnd: title.bottom, waveBegin: wave.top };
    });
    expect(closing.titleEnd, String(width)).toBeLessThan(closing.waveBegin);
  }
});

test("scroll moves the hero print and reveals the two Delhi landmarks separately", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const cover = page.locator("[data-artwork=cover]");
  const introTop = await page.locator("#intro").evaluate((node) => scrollY + node.getBoundingClientRect().top);
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), introTop);
  await expect(cover).toHaveAttribute("data-artwork-active");
  const initial = await cover.locator("img").evaluate((image) => getComputedStyle(image).transform);
  await page.evaluate((top) => window.scrollTo({ top: top + 270, behavior: "instant" }), introTop);
  await expect.poll(() => cover.locator("img").evaluate((image) => getComputedStyle(image).transform)).not.toBe(initial);
  const printShift = await cover.locator("img").evaluate((image) => getComputedStyle(image).translate);
  expect(printShift).not.toBe("none");

  const picture = page.locator(".delhi-photo");
  const gate = picture.locator(".delhi-landmark--gate");
  const colonnade = picture.locator(".delhi-landmark--colonnade");
  const scrollToProgress = (progress: number) => picture.evaluate((scene, progress) => {
    const { top, height } = scene.getBoundingClientRect();
    const range = innerHeight * .75 + Math.min(height, innerHeight) * .27;
    scrollTo({ top: top + scrollY - innerHeight * .97 + range * progress, behavior: "instant" });
  }, progress);
  for (const layout of [{ path: "/", width: 1440 }, { path: "/immersion/", width: 390 }]) {
    await page.setViewportSize({ width: layout.width, height: 900 });
    await page.goto(layout.path);
    await page.evaluate(() => document.fonts.ready);
    await scrollToProgress(.34);
    await expect(picture).toHaveAttribute("data-artwork-active");
    await expect.poll(() => gate.evaluate((node) => Number(getComputedStyle(node).opacity))).toBeGreaterThan(.5);
    await expect(colonnade).toHaveCSS("opacity", "0");
    await expect(gate).toHaveCSS("clip-path", /-gate/);
    await expect(colonnade).toHaveCSS("clip-path", /-colonnade/);
    const entering = await colonnade.evaluate((node) => getComputedStyle(node).transform);
    await scrollToProgress(.89);
    await expect(colonnade).toHaveCSS("opacity", "1");
    await expect(colonnade).not.toHaveCSS("transform", entering);
    await scrollToProgress(.34);
    await expect(colonnade).toHaveCSS("opacity", "0");
  }

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(picture).not.toHaveAttribute("data-artwork-active");
  await expect(picture.locator(".delhi-planes")).toBeHidden();
  await expect(picture.getByRole("img")).toBeVisible();
});
