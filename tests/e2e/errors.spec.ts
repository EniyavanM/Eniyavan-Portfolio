import { expect, test } from '@playwright/test';

test('no console errors or CSP violations on key pages', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(`${page.url()}: ${m.text()}`));
  page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message}`));
  for (const path of [
    '/',
    '/projects',
    '/projects/daymark',
    '/projects/pottalam',
    '/projects/insightstack',
    '/resume',
    '/about',
    '/contact',
  ]) {
    await page.goto(path, { waitUntil: 'networkidle' });
  }
  expect(errors).toEqual([]);
});
