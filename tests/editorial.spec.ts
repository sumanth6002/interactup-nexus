import { expect, test } from "@playwright/test";

test.use({ serviceWorkers: "block" });

test("top-level links use the native editorial page transition", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    window.addEventListener("pagereveal", (event) => {
      const transition = (event as Event & { viewTransition?: ViewTransition }).viewTransition;
      if (!transition) return;
      document.documentElement.dataset.nativeTransition = "true";
      void transition.ready.then(() => {
        const curtain = document.getAnimations().find((animation) => animation instanceof CSSAnimation && animation.animationName === "route-in");
        if (curtain) document.documentElement.dataset.curtainDuration = String(curtain.effect?.getTiming().duration);
        document.documentElement.dataset.curtainImage = getComputedStyle(document.documentElement, "::view-transition").backgroundImage;
      }).catch(() => {});
    });
  });
  await page.goto("/");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Experience Lab" }).click();
  await expect(page).toHaveURL(/\/experiences\/$/);
  await expect(page.locator("html")).toHaveAttribute("data-native-transition", "true");
  await expect(page.locator("html")).toHaveAttribute("data-curtain-duration", "810");
  await expect(page.locator("html")).toHaveAttribute("data-curtain-image", "none");
  await page.goBack();
  await expect(page.getByRole("heading", { name: /Potential/ })).toBeVisible();
});

test("programme hover keeps text in place and the title waits for the route wipe", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    window.addEventListener("pagereveal", (event) => {
      const transition = (event as Event & { viewTransition?: ViewTransition }).viewTransition;
      void transition?.ready.then(() => {
        requestAnimationFrame(() => {
          const animations = document.getAnimations().filter((animation): animation is CSSAnimation => animation instanceof CSSAnimation);
          const route = animations.find(({ animationName }) => animationName === "route-in");
          const title = animations.find(({ animationName }) => animationName === "programme-arrive");
          if (!route?.effect || !(title?.effect instanceof KeyframeEffect)) return;
          document.documentElement.dataset.titleSharesDuration = String(route.effect.getTiming().duration === title.effect.getTiming().duration);
          document.documentElement.dataset.titleStartsHidden = String(title.effect.getKeyframes()[0]?.opacity === "0");
        });
      }).catch(() => {});
    });
  });

  for (const [path, selector] of [["/", ".home-index-row"], ["/programmes/", ".directory-row"]]) {
    await page.goto(path, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const row = page.locator(selector).filter({ has: page.getByRole("link", { name: /Fluency & Weekend Sessions/ }) }).first();
    const title = row.locator(".programme-link-title");
    await row.scrollIntoViewIfNeeded();
    await page.mouse.move(1, 1);
    const width = await title.evaluate((node) => node.getBoundingClientRect().width);
    await row.hover();
    await expect(row.locator(".title-arrow")).toHaveCSS("opacity", "1");
    expect(await title.evaluate((node) => node.getBoundingClientRect().width)).toBe(width);
  }

  await page.getByRole("link", { name: /Fluency & Weekend Sessions/ }).click();
  await expect(page).toHaveURL(/\/programmes\/fluency\/$/);
  await expect(page.locator("html")).toHaveAttribute("data-title-shares-duration", "true");
  await expect(page.locator("html")).toHaveAttribute("data-title-starts-hidden", "true");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Fluency & Weekend Sessions");
});

test("scroll changes all three documentary frames while the composition stays pinned", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const pin = page.locator(".documentary-pin");
  const art = pin.locator(".doc-art");
  await expect(pin).toHaveCSS("position", "sticky");
  await page.evaluate(() => document.fonts.ready);
  const timing = await pin.evaluate((node) => {
    const chapter = node.parentElement!;
    const bounds = chapter.getBoundingClientRect();
    const box = getComputedStyle(chapter);
    const padding = parseFloat(box.paddingTop);
    const top = parseFloat(getComputedStyle(node).top);
    return { base: bounds.top + scrollY + padding - top, span: bounds.height - padding - parseFloat(box.paddingBottom) - (node as HTMLElement).offsetHeight, top };
  });
  expect(timing.span).toBeGreaterThan(200);

  for (const [ratio, expected] of [[.14, "0"], [.49, "1"], [.82, "2"], [.13, "0"]] as const) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), timing.base + timing.span * ratio);
    await expect(art).toHaveAttribute("data-reel-step", expected);
    const pinY = await pin.evaluate((node) => node.getBoundingClientRect().top);
    expect(Math.abs(pinY - timing.top)).toBeLessThan(3);
  }
});

test("the hero crossing respects a visible drawing pace", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const stroke = page.locator(".journey-ink");
  await expect(stroke).toHaveAttribute("stroke-dashoffset", /\d/);
  await page.evaluate(() => document.fonts.ready);
  const result = await page.evaluate(async () => {
    const stroke = document.querySelector(".journey-ink")!;
    const offset = () => Number(stroke.getAttribute("stroke-dashoffset"));
    const previous = offset();
    const target = document.querySelector("#impact")!.getBoundingClientRect().top + scrollY + 52 - innerHeight * .69;
    const start = performance.now();
    window.scrollTo({ top: target, behavior: "instant" });
    await new Promise((resolve) => window.setTimeout(resolve, 280));
    return { elapsed: performance.now() - start, drawn: previous - offset() };
  });
  expect(result.drawn).toBeGreaterThan(35);
  expect(result.drawn).toBeLessThan(result.elapsed * 1.14 + 100);
});
