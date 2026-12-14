import { defineConfig, devices } from '@playwright/test';

const PORT = 4321;

export default defineConfig({
  testDir: './tests',
  reporter: 'list',
  use: {
    trace: 'retain-on-failure',
  },
  // Serves Day 6's fixtures, so generated scripts run against the same pages.
  webServer: {
    command: `npx http-server ../results-scraper/fixtures -p ${PORT} -c-1 --silent`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
