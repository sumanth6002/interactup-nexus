import { defineConfig } from "@playwright/test";

const externalServer = process.env.QA_URL;

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  fullyParallel: true,
  workers: 2,
  timeout: 45_000,
  reporter: "list",
  globalSetup: externalServer ? undefined : "./tests/global-setup.ts",
  use: {
    browserName: "chromium",
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    // WebGL scenarios launch their own Chromium instances with SwiftShader.
    launchOptions: process.env.QA_FALLBACK === "1" ? { args: ["--disable-webgl"] } : undefined,
    baseURL: externalServer || "http://127.0.0.1:4173",
    trace: "retain-on-failure",
  },
});
