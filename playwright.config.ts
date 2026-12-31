import { defineConfig, devices } from "@playwright/test"

const baseURL = "http://127.0.0.1:8787"

export default defineConfig({
  testDir: "./tests/e2e",
  outputDir: "./test-results",
  reporter: "list",
  use: { baseURL, serviceWorkers: "block", colorScheme: "light" },
  webServer: {
    command: "npm run preview",
    url: baseURL,
    reuseExistingServer: false,
    env: { WRANGLER_SEND_METRICS: "false", WRANGLER_HIDE_BANNER: "true" },
  },
  projects: [
    { name: "desktop", use: devices["Desktop Chrome"] },
    { name: "mobile", use: devices["Pixel 5"] },
  ],
})
