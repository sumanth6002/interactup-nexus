import { chromium, expect, test } from "@playwright/test";

test("Experience Lab stations transition seamlessly in one persistent 3D world", async ({ baseURL }) => {
  test.setTimeout(120_000);
  const browser = await chromium.launch({
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  });
  try {
    const page = await browser.newPage({ baseURL, viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto("/experiences/");
    const scene = page.locator(".district-scene");
    await expect(scene).toHaveAttribute("data-world", "ready", { timeout: 25_000 });
    const canvas = await scene.locator("canvas").elementHandle();

    const switcher = page.getByRole("navigation", { name: "Experience Lab stations" });
    await expect(switcher.getByRole("link")).toHaveCount(5);

    // Choreographed transitions across Speaking -> Market -> Pitch -> AdMack -> Market
    await switcher.getByRole("link", { name: "Speaking" }).click();
    await expect(page).toHaveURL(/experiences\/speak\/$/);
    await expect(page.locator(".district-site")).toHaveAttribute("data-lab-station", "arena");
    expect(await canvas?.evaluate((el) => el === document.querySelector(".district-scene canvas"))).toBe(true);

    await switcher.getByRole("link", { name: "Market" }).click();
    await expect(page).toHaveURL(/experiences\/market\/$/);
    await expect(page.locator(".district-site")).toHaveAttribute("data-lab-station", "market");
    expect(await canvas?.evaluate((el) => el === document.querySelector(".district-scene canvas"))).toBe(true);

    // Rapid interrupted navigation: click Pitch, immediately click AdMack before flight finishes
    await scene.evaluate((element) => {
      const shell = element.closest(".district-site")!;
      const observer = new MutationObserver(() => {
        if (shell.getAttribute("data-lab-station") !== "pitch") return;
        element.setAttribute("data-first-pitch-mode", element.querySelector("canvas")?.dataset.sceneMode ?? "");
        observer.disconnect();
      });
      observer.observe(shell, { attributes: true, attributeFilter: ["data-lab-station"] });
    });
    await switcher.getByRole("link", { name: "Pitch" }).click();
    await switcher.getByRole("link", { name: "AdMack" }).click();
    await expect(scene).toHaveAttribute("data-first-pitch-mode", "pitch");
    await expect(page).toHaveURL(/experiences\/admack\/$/);
    await expect(page.locator(".district-site")).toHaveAttribute("data-lab-station", "admack");
    expect(await canvas?.evaluate((el) => el === document.querySelector(".district-scene canvas"))).toBe(true);

    // AdMack composition update reflects in workspace and model control
    await page.getByLabel("Composition", { exact: true }).selectOption("Stack");
    await expect(page.locator("figcaption")).toContainText("Stack");

    // Return to Pitch and verify live full-screen presentation overlay
    await switcher.getByRole("link", { name: "Pitch" }).click();
    await expect(page).toHaveURL(/experiences\/pitch\/$/);
    await expect(page.locator(".district-site")).toHaveAttribute("data-lab-station", "pitch");
    await page.getByRole("button", { name: "Full-screen presentation" }).click();
    const dialog = page.getByRole("dialog", { name: "Full-screen pitch presentation" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Next beat" }).click();
    await expect(dialog.getByRole("heading", { name: "Target audience" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    // District map overview exposes clickable 3D landmark pins
    await page.getByRole("button", { name: "District map" }).click();
    const pins = page.getByRole("button", { name: /0[1-7]/ });
    await expect(pins).toHaveCount(7);
    await page.getByRole("button", { name: /03.*Arena/ }).click();
    await expect(page.locator(".district-site")).toHaveAttribute("data-room-key", "arena");

    // Verify 1366x768 Experience Lab layout has zero dock/workspace overlap and zero horizontal overflow
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto("/experiences/admack/");
    await expect(scene).toHaveAttribute("data-world", "ready", { timeout: 25_000 });
    const dockBox = await page.locator(".district-dock").boundingBox();
    const workspaceBox = await page.locator(".world-workspace").boundingBox();
    expect(dockBox!.x + dockBox!.width).toBeLessThanOrEqual(workspaceBox!.x + 4);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(1366);

    // Verify interactive Library books, Workshop brief sheets, and Welcome compact profile switcher
    await page.goto("/#district-library");
    await page.locator("#district-library").getByRole("button", { name: "Browse next programme" }).click();
    await expect(page.locator("#district-library").getByRole("link", { name: "InteractUp Professionals" })).toBeVisible();
    await page.getByRole("navigation", { name: "District stops" }).getByRole("link", { name: "Workshop" }).click();
    await page.locator("#district-workshop").getByRole("button", { name: "Swap campaign brief" }).click();
    await expect(page.locator("#district-workshop")).toContainText("Local maker");
    await page.getByRole("navigation", { name: "District stops" }).getByRole("link", { name: "Welcome" }).click();
    await page.locator("#district-welcome").getByRole("button", { name: "Institutions" }).click();
    await expect(page.locator("#district-welcome").getByRole("link", { name: "Explore college partnerships" })).toHaveAttribute("href", "/colleges/");

    expect(errors).toEqual([]);
  } finally {
    await browser.close();
  }
});
