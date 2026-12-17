import { defineConfig, devices } from "@playwright/test";
import { API_URL, MAIL_URL, SITE_URL, SMTP_PORT } from "./e2e/env.ts";

export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/seed.ts",
  workers: 1,
  forbidOnly: !!process.env.CI,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: SITE_URL,
    locale: "fr-FR",
    timezoneId: "Europe/Paris",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "ordinateur", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] }, testMatch: "wei.spec.ts" },
  ],
  webServer: [
    {
      command: `mailpit --listen ${new URL(MAIL_URL).host} --smtp 127.0.0.1:${SMTP_PORT}`,
      url: MAIL_URL,
    },
    {
      command: "node e2e/backend.ts",
      url: `${API_URL}/api/health`,
    },
    {
      command: `npx vite --host 127.0.0.1 --port ${new URL(SITE_URL).port} --strictPort`,
      url: SITE_URL,
      env: { VITE_PB_URL: API_URL },
      stderr: "ignore",
    },
  ],
});
