import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4173/Persona/";
export default defineConfig({
  testDir: "./tests/browser",
  timeout: 60_000,
  forbidOnly: !!process.env.CI,
  workers: 2,
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  webServer: {
    command: "python3 -m http.server 4173 --bind 127.0.0.1 --directory _site",
    url: baseURL,
    stderr: "ignore",
  },
  use: {
    baseURL,
    browserName: "chromium",
    channel: "chrome",
    screenshot: "only-on-failure",
    actionTimeout: 10_000,
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    { name: "mobile", testIgnore: "**/package.spec.mjs", use: { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true } },
  ],
});
