// @ts-check
const { defineConfig, devices } = require('@playwright/test');
require('dotenv').config({ path: './adactin-hotel-e2e-suite/.env' });

module.exports = defineConfig({
  timeout: 60000,
  expect: {
    timeout: 10000,
  },
  fullyParallel: false,
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['allure-playwright', { outputFolder: 'allure-results', detail: true }],
    ['list']
  ],
  use: {
    baseURL: 'https://adactinhotelapp.com/',
    headless: true,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      testDir: './adactin-hotel-e2e-suite/tests',
      testIgnore: /.*\/api\/.*/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      testDir: './adactin-hotel-e2e-suite/tests',
      testIgnore: /.*\/api\/.*/,
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      testDir: './adactin-hotel-e2e-suite/tests',
      testIgnore: /.*\/api\/.*/,
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'api',
      testDir: './tests/api',
      testMatch: /.*\.api\.spec\.js/,
      retries: process.env.CI ? 1 : 0,
      use: {
        baseURL: process.env.API_BASE_URL || 'https://restful-booker.herokuapp.com',
      },
    },
  ],
});
