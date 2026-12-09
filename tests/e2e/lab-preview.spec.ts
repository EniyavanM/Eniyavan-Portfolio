import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('preview /lab shows the heatmap with activity and draft badges', async ({ page }) => {
  await page.goto('/lab');
  await expect(page.locator('[data-heatmap]')).toBeVisible();
  expect(
    await page
      .locator(
        '.heat-cell[data-level="1"], .heat-cell[data-level="2"], .heat-cell[data-level="3"], .heat-cell[data-level="4"]',
      )
      .count(),
  ).toBeGreaterThan(0);
  await page.goto('/lab/tasks');
  await expect(page.locator('[data-draft-badge]').first()).toBeVisible();
});

test('preview robots.txt disallows all and pages are noindex', async ({ page, request }) => {
  expect(await (await request.get('/robots.txt')).text()).toMatch(/Disallow:\s*\/\s*$/m);
  await page.goto('/lab');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});

test('no serious axe violations on preview /lab', async ({ page }) => {
  await page.goto('/lab');
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(
    violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id),
  ).toEqual([]);
});

test('no console errors or CSP violations on lab and writing pages', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(`${page.url()}: ${m.text()}`));
  page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message}`));
  for (const path of [
    '/lab',
    '/lab/activity',
    '/lab/roadmap',
    '/lab/tasks',
    '/lab/tasks/docker-bridge-networking',
    '/aws-labs',
    '/aws-labs/task-06-async-order-processing',
    '/lab/journal',
    '/lab/troubleshooting/alb-targets-unhealthy',
    '/writing/docker-networking-explained',
  ]) {
    await page.goto(path, { waitUntil: 'networkidle' });
  }
  expect(errors).toEqual([]);
});
