import { expect, test } from "@playwright/test";

test("directory highlighting keeps the selected title anchored", async ({ page }) => {
  await page.goto("/programmes/");
  const row = page.locator(".directory-row").filter({ has: page.getByRole("link", { name: "Fluency & Weekend Sessions" }) });
  const link = row.getByRole("link", { name: "Fluency & Weekend Sessions" });
  const before = (await link.boundingBox())!.width;
  await link.hover();
  await expect.poll(() => row.evaluate((el) => getComputedStyle(el, "::before").opacity)).toBe("1");
  expect(Math.abs((await link.boundingBox())!.width - before)).toBeLessThan(0.5);
  await link.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Fluency & Weekend Sessions");
  await expect(page.locator(".district-site")).toHaveAttribute("data-room", "Programme Library");
});
