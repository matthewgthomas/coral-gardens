import fs from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

const CHROME_MAC_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const hasSystemChrome = !process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE && fs.existsSync(CHROME_MAC_PATH);

const PORT = Number(process.env.PLAYWRIGHT_PORT || 4179);
const BASE_PATH = '/coral-gardens/';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  timeout: 45_000,
  expect: {
    timeout: 10_000,
  },
  reporter: [['list']],
  use: {
    baseURL: `http://127.0.0.1:${PORT}${BASE_PATH}`,
    trace: 'retain-on-failure',
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE },
    viewport: { width: 1440, height: 900 },
    ...(hasSystemChrome ? { channel: 'chrome' } : {}),
  },
  projects: [
    {
      name: 'desktop-chrome',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
        ...(hasSystemChrome ? { channel: 'chrome' } : {}),
      },
    },
  ],
  webServer: {
    command: `PORT=${PORT} BASE_PATH=/coral-gardens node tests/helpers/serve-subpath.mjs`,
    url: `http://127.0.0.1:${PORT}/__health`,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
