import { defineConfig, devices } from '@playwright/test';

const base = (process.env.SITE_BASE || '/').replace(/\/$/, '');
const host = 'http://127.0.0.1:4371';
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  workers: 2,
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `${host}${base}/`,
    launchOptions: { executablePath },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4371 --ignore-lock',
    url: `${host}${base}/`,
    env: { ASTRO_TELEMETRY_DISABLED: '1' },
  },
});
