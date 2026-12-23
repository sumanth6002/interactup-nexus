import { expect, test } from "@playwright/test";

test("institution forms are present before hydration and valid enquiry presets survive reload", async ({ page, browser, baseURL }) => {
  const plain = await browser.newContext({ baseURL, javaScriptEnabled: false, serviceWorkers: "block" });
  try {
    const unhydrated = await plain.newPage();
    await unhydrated.goto("/institutions/?cohort=20&days=2", { waitUntil: "domcontentloaded" });
    await expect(unhydrated.getByLabel("Institution name")).toBeVisible();
    await expect(unhydrated.getByText("₹1,20,000")).toBeVisible();
  } finally {
    await plain.close();
  }
  await page.goto("/institutions/?cohort=25&days=3", { waitUntil: "domcontentloaded" });
  await expect(page.getByLabel("Cohort size")).toHaveValue("25");
  await expect(page.getByLabel("Duration (days)")).toHaveValue("3");
  await expect(page.getByText("₹2,25,000")).toBeVisible();
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByLabel("Cohort size")).toHaveValue("25");
  await page.goto("/institutions/?cohort=0x19&days=3");
  await expect(page.getByLabel("Cohort size")).toHaveValue("20");
});

test("competition registrations use official links and expire", async ({ page }) => {
  const preRendered = await page.request.get("/opportunities/");
  expect(await preRendered.text()).toContain("View on Unstop");
  await page.clock.setFixedTime(new Date("2026-12-11T12:00:00+05:30"));
  await page.goto("/opportunities/", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("link", { name: "The Great Debate", exact: true })).toHaveAttribute("href", "/stories/great-debate/");
  await expect(page.getByRole("link", { name: "Apply on Unstop for The Great Debate" })).toHaveCount(0);
  const nexus = page.getByRole("link", { name: "Apply on Unstop for InteractUp NEXUS National Hackathon" });
  await expect(nexus).toHaveAttribute("href", /unstop.com.*1828645$/);
  await page.clock.setFixedTime(new Date("2027-02-01T12:00:00+05:30"));
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByText("These published application windows have closed.")).toBeVisible();
  await expect(page.getByRole("link", { name: /Apply on Unstop/ })).toHaveCount(0);
  await page.getByText("Past application windows", { exact: true }).click();
  await expect(page.getByRole("link", { name: "InteractUp NEXUS National Hackathon", exact: true })).toBeVisible();
});

test("founders and brands can follow their Welcome Desk pathways", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#district-welcome");
  const panel = page.locator("#district-welcome .district-panel");
  await panel.getByRole("button", { name: "Founders" }).click();
  await expect(panel.getByRole("link", { name: "Explore founder opportunities" })).toHaveAttribute("href", "/programmes/startup-group/");
  await panel.getByRole("button", { name: "Companies & brands" }).click();
  await panel.getByRole("link", { name: "Explore brand partnerships" }).click();
  await expect(page.getByRole("heading", { name: "Put a brief in the field." })).toBeVisible();
  await expect(page.getByRole("link", { name: "Continue to WhatsApp" })).toHaveAttribute("href", /^https:\/\/wa\.me\/918383848516/);
});

test("speaking falls back to the timer when the microphone is missing", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "mediaDevices", { value: {
      getUserMedia: () => Promise.reject(new DOMException("Test input has no microphone", "NotFoundError")),
    } });
  });
  await page.goto("/experiences/speak/", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Enable mic & start", exact: true }).click();
  await expect(page.getByText("No microphone found. Continuing with the timer.", { exact: true })).toBeVisible();
});
