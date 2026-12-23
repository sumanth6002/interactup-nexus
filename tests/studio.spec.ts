import { expect, test } from "@playwright/test";

const links = [
  { label: "Programmes", path: "/programmes/" },
  { label: "Events & Stories", path: "/stories/" },
  { label: "For Colleges", path: "/colleges/" },
  { label: "For Brands", path: "/partners/" },
] as const;

test("studio destinations choreograph a shared header, exit and arrival", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const shell = page.locator(".district-site");
  const header = await page.locator(".world-header").elementHandle();
  const canvas = await page.locator(".district-scene canvas").elementHandle();
  await shell.evaluate((element) => {
    element.setAttribute("data-qa-phases", "");
    const observer = new MutationObserver(() => {
      const phase = element.getAttribute("data-route-phase");
      if (phase) element.setAttribute("data-qa-phases", (element.getAttribute("data-qa-phases") ?? "") + phase + " ");
    });
    observer.observe(element, { attributes: true, attributeFilter: ["data-route-phase"] });
  });
  const nav = page.getByRole("navigation", { name: "Main" });
  for (const { label, path } of links) {
    await shell.evaluate((element) => element.setAttribute("data-qa-phases", ""));
    await nav.getByRole("link", { name: label }).click();
    await expect(page).toHaveURL((url) => url.pathname === path);
    await expect(shell).toHaveAttribute("data-qa-phases", /leaving.*entering/);
    await expect(nav.getByRole("link", { name: label })).toHaveAttribute("aria-current", "page");
    await expect(nav.locator(".world-guide-rail")).toHaveCSS("opacity", "1");
    await expect.poll(() => nav.evaluate((element) => {
      const rail = element.querySelector(".world-guide-rail")!.getBoundingClientRect();
      const label = element.querySelector('[aria-current="page"] > span')!.getBoundingClientRect();
      return Math.max(Math.abs(rail.left - label.left), Math.abs(rail.right - label.right));
    })).toBeLessThan(1);
  }
  await page.goBack();
  await expect(page).toHaveURL(/colleges\/$/);
  await expect(nav.getByRole("link", { name: "For Colleges" })).toHaveAttribute("aria-current", "page");
  await page.goForward();
  await expect(page).toHaveURL(/partners\/$/);
  await page.getByRole("link", { name: "InteractUp home" }).click();
  await expect(page).toHaveURL((url) => url.pathname === "/");
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
  expect(await header?.evaluate((el) => el === document.querySelector(".world-header"))).toBe(true);
  expect(await canvas?.evaluate((el) => el === document.querySelector(".district-scene canvas"))).toBe(true);
});

test("rapid navigation settles at the latest destination and keeps the rail aligned", async ({ page }) => {
  await page.goto("/colleges/");
  const nav = page.getByRole("navigation", { name: "Main" });
  await nav.getByRole("link", { name: "For Colleges" }).focus();
  await nav.evaluate((node) => {
    node.querySelector<HTMLAnchorElement>('a[href="/programmes/"]')!.click();
    node.querySelector<HTMLAnchorElement>('a[href="/partners/"]')!.click();
    node.querySelector<HTMLAnchorElement>('a[href="/stories/"]')!.click();
  });
  await expect(page).toHaveURL(/stories\/$/);
  await expect(nav.getByRole("link", { name: "Events & Stories" })).toHaveAttribute("aria-current", "page");
  await expect(page.locator(".district-site[data-route-phase]")).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(/colleges\/$/);
  await nav.getByRole("link", { name: "For Brands" }).click();
  await expect(page).toHaveURL(/partners\/$/);
  await nav.getByRole("link", { name: "Programmes" }).click();
  await expect(page).toHaveURL(/programmes\/$/);
  await expect(page.locator(".district-site[data-route-phase]")).toHaveCount(0);
});

test("phone drawer and history remain usable with reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".district-site")).not.toHaveAttribute("data-route-phase");
  for (const { label, path } of links) {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: label }).click();
    await expect(page).toHaveURL((url) => url.pathname === path);
    await expect(page.locator(".district-site")).not.toHaveAttribute("data-route-phase");
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  }
  await page.goBack();
  await expect(page).toHaveURL(/colleges\/$/);
  await page.getByRole("link", { name: "InteractUp home" }).click();
  await expect(page).toHaveURL((url) => url.pathname === "/");
});
