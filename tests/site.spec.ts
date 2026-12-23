import { expect, test, chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFile } from "node:fs/promises";
import { programmes } from "../data/programmes";
import { stories, storyHref } from "../data/stories";

const routes = ["/", "/programmes/", "/experiences/", "/experiences/speak/", "/experiences/market/", "/experiences/pitch/", "/experiences/admack/", "/immersion/", "/institutions/", "/pathways/", "/passport/", "/community/", "/community/table/", "/community/chapter/", "/about/", "/join/", "/live-projects/", "/opportunities/", "/partners/", "/privacy/", "/offline/", "/colleges/", "/stories/", ...programmes.map((p) => "/programmes/" + p.slug + "/"), ...stories.map((story) => storyHref(story.slug))];
test("each entry point serves a pre-rendered page with unique metadata and one h1", async ({ browser, baseURL }) => {
  test.setTimeout(150_000);
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, serviceWorkers: "block" });
  const page = await context.newPage();
  const titles = new Set<string>();
  try {
    for (const route of routes) {
      const response = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(response?.status(), route).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page.locator("meta[name=description]")).toHaveCount(1);
      titles.add(await page.title());
    }
    expect(titles.size).toBe(routes.length);
    const missing = await page.goto("/programmes/does-not-exist/");
    expect(missing?.status()).toBe(404);
  } finally {
    await context.close();
  }
});

test("programme navigation works with browser history inside the district", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Programmes" }).click();
  await expect(page).toHaveURL(/programmes\/$/);
  await page.getByRole("link", { name: "Fluency & Weekend Sessions" }).click();
  await expect(page).toHaveURL(/fluency\/$/);
  await page.goBack();
  await expect(page).toHaveURL(/programmes\/$/);
  await page.goForward();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Fluency & Weekend Sessions");
});

test("search, filters, comparison, saves, export and deletion", async ({ page }) => {
  await page.goto("/pathways/");
  await page.getByLabel("Search programmes").fill("fluency");
  await expect(page.getByRole("status")).toHaveText("1 programme found");
  await page.getByRole("button", { name: "Compare Fluency & Weekend Sessions" }).click();
  await expect(page.getByRole("table")).toContainText("Advertised as free");
  await page.getByRole("button", { name: "Save programme" }).click();
  await page.getByLabel("Audience", { exact: true }).selectOption("Founders");
  await expect(page.getByRole("status")).toHaveText("0 programmes found");
  await page.goto("/passport/");
  await expect(page.getByRole("link", { name: "Fluency & Weekend Sessions" })).toBeVisible();
  const exported = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export my data" }).click();
  const data = await exported;
  expect(data.suggestedFilename()).toBe("interactup-local-data.json");
  expect(JSON.parse(await readFile((await data.path())!, "utf8")).saved).toEqual(["fluency"]);
  await page.getByRole("button", { name: "Delete local data" }).click();
  await page.getByRole("button", { name: "Delete data", exact: true }).click();
  await page.reload();
  await expect(page.getByRole("link", { name: "Fluency & Weekend Sessions" })).toHaveCount(0);
});

test("speaking timer can pause and resume, then export an actual receipt", async ({ page }) => {
  await page.goto("/experiences/speak/");
  await page.getByLabel("Custom topic (optional)").fill("A deliberate practice example");
  await page.getByRole("button", { name: "Use timer only", exact: true }).click();
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await expect(page.getByText("Paused", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Resume" }).click();
  await page.getByRole("button", { name: "Finish session", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Voice Receipt" })).toBeVisible();
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download Voice Receipt" }).click();
  const file = await pending;
  expect((await readFile((await file.path())!)).subarray(1, 4).toString()).toBe("PNG");
  await page.goto("/passport/");
  await expect(page.getByText("A deliberate practice example")).toBeVisible();
});

test("speaking continues after microphone permission is denied", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator.mediaDevices, "getUserMedia", { value: () => Promise.reject(new DOMException("Denied", "NotAllowedError")) }));
  await page.goto("/experiences/speak/");
  await page.getByRole("button", { name: "Enable mic & start" }).click();
  await expect(page.getByText(/Microphone permission denied/)).toBeVisible();
  await page.getByRole("button", { name: "Finish session", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Voice Receipt" })).toBeVisible();
});

test("real Web Audio shows activity with a fake input when recognition is unavailable", async ({}, info) => {
  const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || undefined, args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] });
  try {
    const page = await browser.newPage({ baseURL: String(info.project.use.baseURL) });
    await page.addInitScript(() => {
      Object.defineProperties(window, { SpeechRecognition: { value: undefined }, webkitSpeechRecognition: { value: undefined } });
      for (const name of ["webgl", "webgl2"]) {
        const original = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: unknown[]) {
          if (args[0] === name) return null;
          return Reflect.apply(original, this, args);
        } as typeof HTMLCanvasElement.prototype.getContext;
      }
    });
    await page.goto("/experiences/speak/");
    await page.getByLabel("Browser transcription").selectOption("en-IN");
    await page.getByRole("button", { name: "Enable mic & start" }).click();
    await expect(page.getByText(/Speech recognition is unavailable/)).toBeVisible({ timeout: 15_000 });
    await expect(page.locator(".meter i")).toHaveCount(56);
    await expect.poll(() => page.locator(".meter i").evaluateAll((bars) => Math.max(...bars.map((bar) => parseFloat((bar as HTMLElement).style.height))))).toBeGreaterThan(3);
    await page.getByRole("button", { name: "Finish session", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Voice Receipt" })).toBeVisible();
  } finally { await browser.close(); }
});

test("market completes three rounds with ledger and replay", async ({ page }) => {
  await page.goto("/experiences/market/");
  await page.getByRole("button", { name: /Negotiate/ }).click();
  await page.getByRole("button", { name: /Buy stock/ }).click();
  await expect(page.getByText("Grid notebooks · 8", { exact: true })).toBeVisible();
  await page.getByLabel("Selling price (credits)").fill("17");
  await page.getByRole("button", { name: "Run trading round", exact: true }).click();
  await expect(page.getByText("Grid notebooks · 3", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Run trading round", exact: true }).click();
  await page.getByRole("button", { name: "Run trading round", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Market results" })).toBeVisible();
  await expect(page.getByRole("table")).toContainText("Supplier tasting/sample");
  await page.getByRole("button", { name: "Replay market" }).click();
  await expect(page.getByText("Grid notebooks · 0", { exact: true })).toBeVisible();
});

test("pitch saves edits, presents them and exports a summary", async ({ page }) => {
  await page.goto("/experiences/pitch/");
  await page.getByLabel("Problem", { exact: true }).fill("Students need quiet workspace.");
  await page.evaluate(() => {
    const key = "interactup:v1:pitch";
    const draft = JSON.parse(localStorage.getItem(key)!);
    localStorage.setItem(key, JSON.stringify({ ...draft, previousSettings: { version: 0 } }));
  });
  await page.reload();
  await expect(page.getByLabel("Problem", { exact: true })).toHaveValue("Students need quiet workspace.");
  await page.getByRole("button", { name: "Full-screen presentation" }).click();
  await expect(page.getByRole("button", { name: "Exit presentation" })).toBeVisible();
  await page.getByRole("button", { name: "Exit presentation" }).click();
  await expect(page.getByRole("button", { name: "Full-screen presentation" })).toBeFocused();
  await page.getByRole("button", { name: "Start / resume rehearsal" }).click();
  await expect(page.getByText("Rehearsal running.")).toBeVisible();
  await page.getByRole("button", { name: "Pause rehearsal" }).click();
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download pitch summary" }).click();
  expect(await readFile((await (await pending).path())!, "utf8")).toContain("Students need quiet workspace.");
});

test("campaign canvas responds to design settings and exports PNG", async ({ page }) => {
  await page.goto("/experiences/admack/");
  const proof = page.getByLabel(/^Campaign poster:/);
  const pixels = () => proof.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
  const first = await pixels();
  await page.getByLabel("Poster headline").fill("The campus of the future");
  await page.getByLabel("Composition", { exact: true }).selectOption("Signal");
  await expect(proof).toHaveAttribute("aria-label", /The campus of the future/);
  await expect.poll(pixels).not.toBe(first);
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download poster PNG" }).click();
  const download = await pending;
  expect((await readFile((await download.path())!)).subarray(1, 4).toString()).toBe("PNG");
  await page.reload();
  await expect(page.getByLabel("Poster headline")).toHaveValue("The campus of the future");
});

test("cohort estimate is linked from Delhi Immersion and exports a PDF", async ({ page }) => {
  await page.goto("/immersion/");
  await page.getByLabel("Students", { exact: true }).fill("40");
  await page.getByLabel("Days", { exact: true }).selectOption("3");
  await page.getByRole("link", { name: "Open Institution Studio" }).click();
  await expect(page.getByLabel("Cohort size")).toHaveValue("40");
  await expect(page.getByText("₹3,60,000", { exact: true })).toBeVisible();
  await page.getByLabel("Cohort size").fill("10");
  await expect(page.getByRole("button", { name: "Download proposal PDF" })).toBeDisabled();
  await page.getByLabel("Cohort size").fill("40");
  await page.getByLabel("Institution name").fill("Campus Lab");
  await page.getByRole("checkbox", { name: "Business Pitch" }).check();
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download proposal PDF" }).click();
  const pdf = await pending;
  expect((await readFile((await pdf.path())!)).subarray(0, 4).toString()).toBe("%PDF");
  await pdf.saveAs("test-results/verified-immersion.pdf");
});

test("Table Mode rotates participants, captures feedback and survives in Passport", async ({ page }) => {
  await page.goto("/community/table/");
  await page.getByLabel("Participant names or aliases").fill("Asha, Noor, Samir");
  await page.getByRole("button", { name: "Create session" }).click();
  await expect(page.getByRole("heading", { name: "Asha" })).toBeVisible();
  await page.getByRole("button", { name: "Start / resume turn" }).click();
  await page.getByRole("button", { name: "Pause turn" }).click();
  await page.getByLabel("Peer feedback for this turn (optional)").fill("Clear opening.");
  await page.getByRole("button", { name: "Next participant", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Noor" })).toBeVisible();
  await page.getByRole("button", { name: "Skip turn" }).click();
  await expect(page.getByRole("heading", { name: "Samir" })).toBeVisible();
  await page.getByLabel("Peer feedback for this turn (optional)").fill("Close with an example.");
  await page.getByRole("button", { name: "Finish session", exact: true }).click();
  await expect(page.getByText("Clear opening.")).toBeVisible();
  const notesEvent = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download session notes" }).click();
  const notes = await readFile((await (await notesEvent).path())!, "utf8");
  expect(notes).toContain("Peer feedback: Close with an example.");
  await page.goto("/passport/");
  await expect(page.getByText("Table discussion")).toBeVisible();
  const recordEvent = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download record" }).click();
  expect(await readFile((await (await recordEvent).path())!, "utf8")).toBe(notes);
});

test("chapter generates a reviewed draft and produces a downloadable proposal", async ({ page }) => {
  await page.goto("/community/chapter/");
  await page.getByLabel("College name").fill("Delhi Design College");
  await page.getByLabel("Proposed team size").fill("8");
  await page.getByLabel("Proposed coordinator").fill("R. Shah");
  await page.getByRole("button", { name: "Generate draft" }).click();
  await expect(page.getByRole("heading", { name: "Faculty outreach letter" })).toBeVisible();
  await expect(page.getByText(/R\. Shah/).first()).toBeVisible();
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download chapter PDF" }).click();
  const pdf = await pending;
  expect((await readFile((await pdf.path())!)).subarray(0, 4).toString()).toBe("%PDF");
  await pdf.saveAs("test-results/verified-chapter.pdf");
});

test("the mobile district map supports keyboard navigation and reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "District map" }).click();
  await expect(page.getByRole("heading", { name: "Pick a stop." })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "District map" })).toBeFocused();
  await page.getByRole("navigation", { name: "District stops" }).getByRole("link", { name: "Immersion" }).click();
  await page.getByRole("link", { name: "Build a cohort itinerary" }).click();
  await expect(page).toHaveURL(/institutions\/(?:\?.*)?$/);
  await expect(page.locator(".world-workspace")).toHaveCSS("animation-name", "none");
});

test("all requested widths preserve page width and hero text", async ({ page }) => {
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const actual = await page.evaluate(() => {
      const first = document.querySelector(".district-intro h1")!;
      const range = document.createRange(); range.selectNodeContents(first);
      return { page: document.documentElement.scrollWidth, title: range.getBoundingClientRect().right };
    });
    expect(actual.page, String(width)).toBe(width);
    expect(actual.title, String(width)).toBeLessThanOrEqual(width);
  }
  await page.setViewportSize({ width: 360, height: 800 });
  for (const route of ["/experiences/speak/", "/experiences/market/", "/experiences/pitch/", "/experiences/admack/", "/institutions/", "/passport/", "/community/table/", "/community/chapter/"]) {
    await page.goto(route);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), route).toBe(360);
  }
});

test("axe checks key routes for WCAG A and AA rules", async ({ page }) => {
  test.setTimeout(120_000);
  for (const path of ["/", "/programmes/", "/experiences/", "/experiences/speak/", "/experiences/market/", "/experiences/pitch/", "/experiences/admack/", "/institutions/", "/passport/", "/community/table/", "/community/chapter/"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    if (path === "/institutions/") await expect(page.getByLabel("Institution name")).toBeVisible();
    const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(result.violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)]), path).toEqual([]);
  }
});

test("programme facts and participation terms align and wrap at desktop and phone widths", async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/programmes/startup-group/");
    await expect(page.locator(".programme-facts dd")).toHaveText(["Founders, Students", "Founder network"]);
    await expect(page.getByRole("link", { name: "Open official registration" })).toHaveAttribute("href", /forms\.gle/);
    expect(await page.locator(".programme-detail").evaluate((detail) =>
      Array.from(detail.querySelectorAll<HTMLElement>("dd, h2, h3")).every((element) => element.scrollWidth <= element.clientWidth + 1),
    )).toBe(true);
  }
});

test("production offline shell runs Table Mode and serves offline fallback", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(async () => navigator.serviceWorker.ready);
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await context.setOffline(true);
  await page.goto("/community/table/");
  await page.getByLabel("Participant names or aliases").fill("Offline Asha, Offline Noor");
  await page.getByRole("button", { name: "Create session" }).click();
  await expect(page.getByRole("heading", { name: "Offline Asha" })).toBeVisible();
  await page.getByRole("button", { name: "Finish session", exact: true }).click();
  await page.getByRole("link", { name: "Growth Passport" }).first().click();
  await expect(page.getByText("Table discussion")).toBeVisible();
  await page.goto("/not-in-cache/");
  await expect(page.getByRole("heading", { name: "Keep practising." })).toBeVisible();
});
