import { expect, test } from "@playwright/test";

test("hero reacts to the pointer and the documentary changes with native scroll", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const hero = page.locator(".hero-wrap");
  await hero.evaluate((node) => node.scrollIntoView({ block: "start", behavior: "instant" }));
  const bounds = await hero.boundingBox();
  expect(bounds).not.toBeNull();
  const { x, y, width } = bounds!;
  await expect.poll(async () => {
    await page.mouse.move(x + width * .6, y + 100);
    await page.mouse.move(x + width * .88, y + 200, { steps: 3 });
    return hero.evaluate((el) => parseFloat((el as HTMLElement).style.getPropertyValue("--hero-x")));
  }).toBeGreaterThan(.55);
  await page.mouse.move(1, 1);
  await expect.poll(() => hero.evaluate((el) => (el as HTMLElement).style.getPropertyValue("--hero-x"))).toBe("");

  const art = page.locator(".doc-art");
  const ring = art.evaluate((node) => getComputedStyle(node, "::before").animationName);
  expect(await ring).toBe("doc-ring");
  const top = await art.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top - 700);
  await expect.poll(() => art.evaluate((node) => getComputedStyle(node, "::before").scale)).not.toBe("none");
  const entering = await art.evaluate((node) => getComputedStyle(node, "::before").scale);
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top - 160);
  await expect.poll(() => art.evaluate((node) => getComputedStyle(node, "::before").scale)).not.toBe(entering);
  await expect(page.getByRole("heading", { name: /Take the floor/ })).toBeVisible();
});

test("Lab, Delhi and market state changes animate actual content", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.getByRole("button", { name: "Make your case" }).click();
  await expect(page.locator(".lab-demo")).toHaveAttribute("data-experience", "pitch");
  await expect(page.locator(".lab-demo .lab-sample")).toHaveCSS("animation-name", "lab-inset");
  await page.getByRole("button", { name: "Next beat" }).click();
  await expect(page.locator(".lab-sample blockquote")).toHaveText("Audience");
  await page.getByRole("button", { name: "Give ideas a look" }).click();
  const campaign = page.locator(".lab-demo[data-experience=admack]");
  await expect(campaign.getByRole("link", { name: "Open workspace" })).toHaveAttribute("href", "/experiences/admack/");
  await expect(campaign.getByRole("button", { name: "Change ink" })).toHaveCount(0);

  await page.goto("/immersion/");
  await page.getByRole("button", { name: "Qutub Minar", exact: true }).click();
  await expect(page.getByRole("button", { name: "Qutub Minar", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".delhi-route-detail h3")).toHaveText("Qutub Minar");
  await expect(page.locator(".route-segment[data-traced]")).toHaveCount(4);
  await expect(page.locator(".route-segment[data-traced]").last()).toHaveCSS("animation-name", "draw-story");

  await page.goto("/experiences/market/");
  await page.getByRole("button", { name: /Buy stock/ }).click();
  await expect(page.getByRole("img", { name: "Opening cash 360 credits, current cash 248 credits after 1 transaction." })).toBeVisible();
  await expect(page.locator(".cash-new")).toHaveCSS("animation-name", "draw-story");
  await expect(page.locator(".cash-chart")).toContainText("1 transaction");
  const gap = await page.locator(".cash-chart svg").evaluate((svg) => {
    const segment = svg.querySelector<SVGPathElement>(".cash-new")!;
    const end = segment.getPointAtLength(segment.getTotalLength());
    const dot = svg.querySelector<SVGCircleElement>(".cash-pin")!;
    return Math.hypot(end.x - dot.cx.baseVal.value, end.y - dot.cy.baseVal.value);
  });
  expect(gap).toBeLessThan(.1);
  await expect(page.locator(".market-ticket")).toContainText("Bought 8");

  await page.goto("/institutions/");
  await page.getByLabel("Duration (days)").selectOption("4");
  await expect(page.locator(".itinerary-flow li")).toHaveCount(4);
  await expect(page.locator(".itinerary-flow li").last()).toContainText("DAY 4");
  await expect(page.locator(".itinerary-flow li").last()).toHaveCSS("position", "relative");
  await page.getByRole("link", { name: "Published terms" }).click();
  await expect(page).toHaveURL(/\/immersion\/#programme-terms$/);
  await expect(page.getByRole("region", { name: "Published terms" })).toContainText("₹3,000");

  await page.goto("/experiences/speak/");
  await page.getByLabel("Speaking environment").selectOption("4");
  await expect(page.locator(".arena-stage")).toHaveAttribute("aria-label", "Large auditorium");
  await expect(page.locator(".arena-seating")).toHaveCSS("animation-name", "arena-focus");
});

test("reduced motion keeps the composition and interactive route usable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".hero-depth")).toHaveCSS("animation-name", "none");
  await expect(page.locator(".doc-stage span").first()).toHaveCSS("animation-name", "none");
  await expect(page.getByRole("heading", { name: /Potential\s*in motion\./i })).toBeVisible();
  await page.goto("/immersion/");
  await page.getByRole("button", { name: "Janpath Market", exact: true }).click();
  await expect(page.locator(".delhi-route-detail h3")).toHaveText("Janpath Market");
  await expect(page.locator(".route-segment[data-traced]")).toHaveCSS("animation-name", "none");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});
