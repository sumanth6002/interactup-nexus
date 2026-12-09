import { expect, test } from "@playwright/test";

test("Delhi landmarks animate separately in the desktop and mobile district rooms", async ({ page }) => {
  const picture = page.locator(".delhi-photo");
  const gate = picture.locator(".delhi-landmark--gate");
  const colonnade = picture.locator(".delhi-landmark--colonnade");
  const scrollToProgress = (progress: number) => picture.evaluate((scene, progress) => {
    const { top, height } = scene.getBoundingClientRect();
    const range = innerHeight * .75 + Math.min(height, innerHeight) * .27;
    const panel = document.getElementById("main")!;
    const scroll = getComputedStyle(panel).position === "fixed" ? panel : window;
    scroll.scrollBy({ top: top - innerHeight * .97 + range * progress, behavior: "instant" });
  }, progress);
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/immersion/");
    await page.evaluate(() => document.fonts.ready);
    await scrollToProgress(.34);
    await expect(picture).toHaveAttribute("data-artwork-active");
    await expect.poll(() => gate.evaluate((node) => Number(getComputedStyle(node).opacity))).toBeGreaterThan(.5);
    await expect(colonnade).toHaveCSS("opacity", "0");
    await scrollToProgress(.89);
    await expect(colonnade).toHaveCSS("opacity", "1");
    await scrollToProgress(.34);
    await expect(colonnade).toHaveCSS("opacity", "0");
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(picture.locator(".delhi-planes")).toBeHidden();
  await expect(picture.getByRole("img")).toBeVisible();
});
