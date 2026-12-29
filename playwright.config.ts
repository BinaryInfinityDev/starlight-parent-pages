import { defineConfig, devices } from "@playwright/test";

// The tests run against a production build of the demo site.
// Set PW_CHANNEL=chrome to use an installed Google Chrome instead of Playwright's own Chromium.
const port = 4399;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    channel: process.env.PW_CHANNEL || undefined,
  },
  projects: [{ name: "desktop", use: { ...devices["Desktop Chrome"], channel: process.env.PW_CHANNEL || undefined } }],
  webServer: {
    // `--ignore-lock` keeps the server in the foreground and independent of any other preview server; without it,
    // Astro moves the server to the background when it detects a coding agent and Playwright sees the command exit.
    command: `npm run build && npx astro preview --root demo --port ${port} --host 127.0.0.1 --ignore-lock`,
    url: `http://127.0.0.1:${port}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
