import { defineConfig, devices } from '@playwright/test';

// Two static builds: production (drafts excluded) and preview (drafts visible, noindex).
// Served with scripts/serve-static.mjs, which mirrors Cloudflare Pages clean URLs and 404.html.
const PROD = 'http://localhost:4401';
const PREVIEW = 'http://localhost:4402';
const layout = /(navigation|theme)\.spec\.ts/;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { trace: 'retain-on-failure' },
  projects: [
    {
      name: 'desktop',
      testIgnore: /lab-preview/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, baseURL: PROD },
    },
    {
      name: 'tablet',
      testMatch: layout,
      use: { ...devices['Desktop Chrome'], viewport: { width: 768, height: 1024 }, baseURL: PROD },
    },
    {
      name: 'mobile',
      testMatch: layout,
      use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 }, baseURL: PROD },
    },
    {
      name: 'preview',
      testMatch: /lab-preview/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
        baseURL: PREVIEW,
      },
    },
  ],
  webServer: [
    {
      command: 'pnpm build && node scripts/serve-static.mjs dist 4401',
      url: PROD,
      timeout: 300_000,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'pnpm build:preview && node scripts/serve-static.mjs dist-preview 4402',
      url: PREVIEW,
      timeout: 300_000,
      reuseExistingServer: !process.env.CI,
    },
  ],
});
