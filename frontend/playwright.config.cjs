const { defineConfig, devices } = require('playwright/test');

module.exports = defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: 'http://127.0.0.1:8002',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-chromium', use: { ...devices['Pixel 5'] } },
  ],
  webServer: {
    command: 'node scripts/preview.mjs',
    cwd: __dirname,
    url: 'http://127.0.0.1:8002/healthz',
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
