import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration.
 * Defaults target the public SauceDemo site; override with BASE_URL / API_BASE_URL.
 * SauceDemo uses `data-test` attributes, so that is the configured test-id attribute.
 * If HTTPS_PROXY is set (corporate network / CI egress proxy), it is honoured
 * for both browser and API requests.
 */
function proxyFromEnv(): { server: string; username?: string; password?: string; bypass?: string } | undefined {
  const raw = process.env.HTTPS_PROXY ?? process.env.https_proxy;
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    return {
      server: `${url.protocol}//${url.host}`,
      username: url.username ? decodeURIComponent(url.username) : undefined,
      password: url.password ? decodeURIComponent(url.password) : undefined,
      bypass: process.env.NO_PROXY ?? process.env.no_proxy,
    };
  } catch {
    return undefined;
  }
}
export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI
    ? [['list'], ['html', { open: 'never' }], ['junit', { outputFile: 'test-results/junit.xml' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.BASE_URL ?? 'https://www.saucedemo.com',
    proxy: proxyFromEnv(),
    testIdAttribute: 'data-test',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
