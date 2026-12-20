import { expect, test } from '@playwright/test';
import { resolveTheme } from '../../theme.config';

test.skip(resolveTheme(process.env.PORTFOLIO_THEME) !== 'articwhite', 'Arctic White intro only');

test('intro counts to 100 and releases the homepage', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const intro = page.locator('#portfolio-intro');
  const bar = intro.locator('[role=progressbar]');
  await expect(intro).toBeVisible();
  await expect(bar).toHaveAttribute('aria-valuenow', '100', { timeout: 6500 });
  await expect(intro).toBeHidden();
  await expect(intro.locator('[data-node].lit text')).toHaveText([
    'Commit',
    'Check',
    'Unit tests',
    'Build',
    'Deploy',
    'Publish',
  ]);
  await expect(intro.locator('[data-route]')).toHaveAttribute('stroke-dashoffset', '0');
  await expect(intro.locator('[role=status]')).toHaveText('Portfolio ready');
  await expect(page.locator('#hero-title')).toBeInViewport();
  await expect(page.locator('[data-project]')).toHaveCount(3);
  await expect(
    page.locator('[data-project=pottalam] img, [data-project=insightstack] img'),
  ).toHaveCount(0);
});

test('visitors can skip the intro and follow a project link', async ({ page }) => {
  // Hold the intro open so automatic completion cannot race the click on a busy runner.
  const start = Date.now();
  await page.clock.install({ time: start });
  await page.clock.pauseAt(start + 60_000);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Skip intro' }).click();
  await expect(page.locator('#portfolio-intro')).toBeHidden();
  await page.clock.resume();
  await page.getByRole('link', { name: 'Explore Projects' }).click();
  await expect(page).toHaveURL(/\/projects\/?$/);
  await expect(page.locator('#portfolio-intro')).toHaveCount(0);
});

test('the homepage is available without JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  await page.goto('/');
  await expect(page.locator('#portfolio-intro')).toBeHidden();
  await expect(page.locator('#hero-title')).toBeInViewport();
  await page.close();
});
