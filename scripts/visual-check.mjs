import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const baseURL = process.env.QA_URL || "http://127.0.0.1:4173";
const location = ".qa/visual";
const mode = process.env.QA_MODE || "all";
await mkdir(location, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || undefined });
const devices = [360, 390, 768, 1024, 1440, 1920];
const routes = [
  ["programme-detail", "/programmes/fluency/"], ["experience-lab", "/experiences/"], ["speaking", "/experiences/speak/"],
  ["market", "/experiences/market/"], ["pitch", "/experiences/pitch/"], ["admack", "/experiences/admack/"],
  ["institution", "/institutions/"], ["passport", "/passport/"], ["table", "/community/table/"], ["chapter", "/community/chapter/"],
  ["immersion", "/immersion/"], ["about", "/about/"],
];
const shots = [];
try {
  const context = await browser.newContext({ baseURL, reducedMotion: "reduce", serviceWorkers: "block" });
  const page = await context.newPage();
  async function ready(path) {
    await page.goto(path, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(async () => {
      for (const image of document.images) image.loading = "eager";
      await Promise.all([...document.images].map((image) => image.decode().catch(() => {})));
    });
  }
  for (const width of mode !== "performance" ? devices : []) {
    await page.setViewportSize({ width, height: width < 641 ? 844 : 900 });
    await ready("/");
    const full = width === 390 || width === 1440;
    await page.screenshot({ path: `${location}/home-${width}.png`, animations: "disabled" });
    if (full) await page.screenshot({ path: `${location}/home-${width}-full.png`, fullPage: true, animations: "disabled" });
    shots.push({ route: "/", width, full });
  }
  for (const [slug, route] of mode !== "performance" ? routes : []) {
    for (const width of (["speaking", "table", "institution", "chapter", "admack"].includes(slug) ? [1440, 390] : [1440])) {
      await page.setViewportSize({ width, height: width < 641 ? 844 : 900 });
      await ready(route);
      await page.screenshot({ path: `${location}/${slug}-${width}.png`, fullPage: true, animations: "disabled" });
      shots.push({ route, width, full: true });
    }
  }
  const perf = [];
  const profiles = [
    ["desktop", { width: 1440, height: 900 }, 1, 20000, 5],
    ["mobile emulation", { width: 390, height: 844 }, 4, 1600, 120],
  ];
  for (const [name, viewport, cpu, kbps, latency] of mode !== "visual" ? profiles : []) {
    for (const path of ["/", "/experiences/speak/"]) {
      const runs = [];
      for (let run = 0; run < 3; run++) {
        const session = await browser.newContext({ baseURL, viewport, serviceWorkers: "block" });
        const tab = await session.newPage();
        await tab.addInitScript(() => {
          window.perfResult = { lcp: 0, cls: 0 };
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) window.perfResult.lcp = entry.startTime;
          }).observe({ type: "largest-contentful-paint", buffered: true });
          let sessionValue = 0, sessionStart = 0, lastShift = 0;
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (entry.hadRecentInput) continue;
              if (entry.startTime - lastShift < 1000 && entry.startTime - sessionStart < 5000) sessionValue += entry.value;
              else { sessionValue = entry.value; sessionStart = entry.startTime; }
              lastShift = entry.startTime;
              window.perfResult.cls = Math.max(window.perfResult.cls, sessionValue);
            }
          }).observe({ type: "layout-shift", buffered: true });
        });
        const cdp = await session.newCDPSession(tab);
        await cdp.send("Network.enable");
        await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
        await cdp.send("Network.emulateNetworkConditions", { offline: false, latency, downloadThroughput: kbps * 125, uploadThroughput: kbps * 125, connectionType: "cellular4g" });
        if (cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
        await tab.goto(path, { waitUntil: "networkidle" });
        await tab.evaluate(() => document.fonts.ready);
        await tab.waitForTimeout(400);
        runs.push(await tab.evaluate(() => ({ ...window.perfResult, transferred: performance.getEntriesByType("resource").reduce((sum, r) => sum + r.transferSize, 0) })));
        await session.close();
      }
      perf.push({ path, scenario: name, runs });
    }
  }
  if (mode !== "performance") await writeFile(location + "/screenshots.json", JSON.stringify(shots, null, 2));
  if (mode !== "visual") {
    await writeFile(location + "/performance.json", JSON.stringify(perf, null, 2));
    console.log(JSON.stringify(perf, null, 2));
  }
} finally { await browser.close(); }
