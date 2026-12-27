import { defineConfig, devices } from "@playwright/test";
/* BASE_URL points the same tests at another copy, such as the static export. */
const base = process.env.BASE_URL ?? "http://localhost:3111/";
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  workers: 3,
  timeout: 40_000,
  reporter: "list",
  use: { baseURL: base, trace: "off" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 860 } } },
    { name: "phone", use: { ...devices["Pixel 7"] }, grep: /@phone/ },
  ],
  ...(process.env.BASE_URL ? {} : { webServer: { command: "npx next start -p 3111", url: base, reuseExistingServer: true } }),
});
